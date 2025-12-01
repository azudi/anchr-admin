"use client";

import { useEffect, useMemo, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Alert,
  Badge,
  Button,
  Card,
  Grid,
  Group,
  List,
  Paper,
  Skeleton,
  Stack,
  Text,
  Title,
  CopyButton,
  Tooltip,
  Select
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Check, Copy, RefreshCcw } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { Role, UserDetail } from "@/types/user";
import { PaginatedTransactionsResponse } from "@/types/transaction";
import { TransactionsTable } from "@/components/TransactionsTable";

function useUserIdFromParams() {
  const params = useParams();
  const rawId = params?.userId;
  if (!rawId) {
    return undefined;
  }
  return Array.isArray(rawId) ? rawId[0] : (rawId as string);
}

function useUserDetail(userId: string | undefined) {
  return useQuery({
    queryKey: ["user-detail", userId],
    queryFn: async () => {
      const response = await apiClient.get<UserDetail>(`/users/${userId}`);
      return response.data;
    },
    enabled: Boolean(userId)
  });
}

function useUserTransactions(userId: string | undefined) {
  return useQuery({
    queryKey: ["user-transactions", userId],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedTransactionsResponse>(
        "/transactions/admin/all",
        {
          params: {
            user: userId,
            skip: 0,
            limit: 5
          }
        }
      );
      return response.data;
    },
    enabled: Boolean(userId)
  });
}

function renderChip(value: string, color = "blue") {
  return (
    <Badge variant="light" color={color} radius="sm">
      {value}
    </Badge>
  );
}

function SkeletonCards() {
  return (
    <Stack gap="lg">
      <Skeleton height={28} width={220} radius="sm" />
      <Grid gutter="lg">
        {Array.from({ length: 4 }).map((_, index) => (
          <Grid.Col span={{ base: 12, md: 6 }} key={`user-skeleton-${index}`}>
            <Card withBorder radius="md" padding="md">
              <Skeleton height={14} width="60%" mb="sm" />
              <Skeleton height={12} width="80%" />
              <Skeleton height={12} width="50%" mt="sm" />
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </Stack>
  );
}

export default function UserDetailPage() {
  const router = useRouter();
  const userId = useUserIdFromParams();
  const queryClient = useQueryClient();
  const [isArchiving, setIsArchiving] = useState(false);

  const { data, isLoading, isFetching, isError, refetch } =
    useUserDetail(userId);
  const {
    data: transactionsData,
    isLoading: isLoadingTransactions,
    isError: isTransactionsError
  } = useUserTransactions(userId);

  const rolesList = useMemo(() => data?.roles ?? [], [data]);
  const notificationSettings = data?.notificationSettings;
  const businessVerification = data?.businessVerification;
  const roleOptions = useMemo(
    () =>
      Object.values(Role).map((role) => ({
        label: role.replace(/_/g, " "),
        value: role
      })),
    []
  );
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  if (!userId) {
    notFound();
  }

  const fullName = data ? `${data.firstName} ${data.lastName}` : "";

  useEffect(() => {
    if (rolesList.length) {
      setSelectedRole(rolesList[0] as Role);
    }
  }, [rolesList]);

  const archiveMutation = useMutation({
    mutationFn: async () => {
      if (!userId) return;
      setIsArchiving(true);
      await apiClient.put(`/users/${userId}/archive`);
    },
    onSuccess: () => {
      notifications.show({
        title: "User deactivated",
        message: "The account has been marked inactive.",
        color: "green"
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      refetch();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to deactivate user.";
      notifications.show({
        title: "Error",
        message,
        color: "red"
      });
    },
    onSettled: () => {
      setIsArchiving(false);
    }
  });

  const roleMutation = useMutation({
    mutationFn: async (role: Role) => {
      if (!userId) return;
      await apiClient.put(`/users/${userId}`, { role });
    },
    onSuccess: () => {
      notifications.show({
        title: "Role updated",
        message: "User role was updated successfully.",
        color: "green"
      });
      queryClient.invalidateQueries({ queryKey: ["user-detail", userId] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to update user role.";
      notifications.show({
        title: "Error updating role",
        message,
        color: "red"
      });
      // revert selection on error
      if (rolesList.length) {
        setSelectedRole(rolesList[0] as Role);
      }
    }
  });

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <Button
          variant="subtle"
          leftSection={<ArrowLeft size={16} />}
          onClick={() => router.push("/dashboard/users")}
        >
          Back to users
        </Button>
        {data ? (
          <Group gap="sm">
            <Tooltip label="Copy user ID" withArrow>
              <CopyButton value={data.id ?? data._id ?? ""} timeout={1500}>
                {({ copied, copy }) => (
                  <Button
                    variant={copied ? "light" : "outline"}
                    color={copied ? "green" : "gray"}
                    size="compact-sm"
                    leftSection={copied ? <Check size={16} /> : <Copy size={16} />} 
                    onClick={copy}
                  >
                    {copied ? "ID copied" : "Copy ID"}
                  </Button>
                )}
              </CopyButton>
            </Tooltip>
            <Button
              color={data.isActive ? "red" : "gray"}
              variant="outline"
              size="compact-sm"
              loading={isArchiving || archiveMutation.isPending}
              onClick={() => {
                if (!userId) return;
                const confirmed = window.confirm(
                  data.isActive
                    ? "Deactivate this account? The user will lose access until reactivated."
                    : "This account is already inactive. Reactivation coming soon."
                );
                if (!confirmed || !data.isActive) {
                  return;
                }
                archiveMutation.mutate();
              }}
              disabled={!data.isActive}
            >
              {data.isActive ? "Deactivate account" : "Account inactive"}
            </Button>
          </Group>
        ) : null}
      </Group>

      <Paper withBorder radius="lg" p="lg" shadow="xs">
        {isLoading ? (
          <SkeletonCards />
        ) : data ? (
          <Stack gap="lg">
            <Stack gap={4}>
              <Title order={2}>{fullName}</Title>
              <Group gap="sm">
                <Text size="sm" c="dimmed">
                  {data.email}
                </Text>
                <Text size="sm" c="dimmed">
                  {data.phoneNumber ?? "No phone on file"}
                </Text>
              </Group>
            <Group gap="xs">
              {renderChip(data.isActive ? "Active" : "Inactive", "green")}
              {data.isVerified
                ? renderChip("Verified", "blue")
                : renderChip("Unverified", "gray")}
              {rolesList.map((role) =>
                renderChip(role.replace(/_/g, " "), "violet")
              )}
            </Group>
          </Stack>

          <Grid gutter="lg">
            <Grid.Col span={{ base: 12, md: 6 }}>
                <Card withBorder radius="md" padding="md">
                  <Stack gap="sm">
                    <Text size="xs" c="dimmed" tt="uppercase">
                      Contact information
                    </Text>
                    <Stack gap={4}>
                      <Group justify="space-between">
                        <Text size="sm" c="dimmed">
                          Email
                        </Text>
                        <Text size="sm" fw={500}>
                          {data.email}
                        </Text>
                      </Group>
                      <Group justify="space-between">
                        <Text size="sm" c="dimmed">
                          Phone
                        </Text>
                        <Text size="sm" fw={500}>
                          {data.phoneNumber ?? "—"}
                        </Text>
                      </Group>
                      <Group justify="space-between">
                        <Text size="sm" c="dimmed">
                          Created at
                        </Text>
                        <Text size="sm" fw={500}>
                          {data.createdAt
                            ? new Date(data.createdAt).toLocaleString()
                            : "—"}
                        </Text>
                      </Group>
                      <Group justify="space-between">
                        <Text size="sm" c="dimmed">
                          Last login
                        </Text>
                        <Text size="sm" fw={500}>
                          {data.lastLogin
                            ? new Date(data.lastLogin).toLocaleString()
                            : "—"}
                        </Text>
                      </Group>
                    </Stack>
                  </Stack>
                </Card>
              </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card withBorder radius="md" padding="md">
                <Stack gap="sm">
                  <Text size="xs" c="dimmed" tt="uppercase">
                    Roles & permissions
                  </Text>
                  <Select
                    label="Primary role"
                    placeholder="Select role"
                    data={roleOptions}
                    value={selectedRole ?? undefined}
                    onChange={(value) => {
                      if (!value) {
                        setSelectedRole(null);
                        return;
                      }
                      const nextRole = value as Role;
                      setSelectedRole(nextRole);
                      if (nextRole !== rolesList[0]) {
                        roleMutation.mutate(nextRole);
                      }
                    }}
                    disabled={roleMutation.isPending}
                  />
                  {rolesList.length ? (
                    <Stack gap="xs">
                      {rolesList.map((role: Role) => (
                        <Group
                          key={role}
                            justify="space-between"
                            className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2"
                          >
                            <Text size="sm" fw={600}>
                              {role.replace(/_/g, " ")}
                            </Text>
                            <Badge color="blue" variant="light">
                              {role === Role.SUPER_ADMIN
                                ? "Full access"
                                : role === Role.ADMIN
                                  ? "Admin access"
                                  : "Standard access"}
                            </Badge>
                          </Group>
                        ))}
                      </Stack>
                    ) : (
                      <Text size="sm" c="dimmed">
                        No roles assigned.
                      </Text>
                    )}
                  </Stack>
                </Card>
              </Grid.Col>
            </Grid>

            <Grid gutter="lg">
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Card withBorder radius="md" padding="md">
                  <Stack gap="sm">
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed" tt="uppercase">
                        Notification preferences
                      </Text>
                      {notificationSettings ? (
                        <Badge variant="light" color="teal">
                          Customised
                        </Badge>
                      ) : null}
                    </Group>
                    {notificationSettings ? (
                      <List spacing="xs" size="sm">
                        <List.Item>
                          Receive notifications:{" "}
                          {notificationSettings.receiveNotification
                            ? "Yes"
                            : "No"}
                        </List.Item>
                        <List.Item>
                          Receive emails:{" "}
                          {notificationSettings.receiveEmails ? "Yes" : "No"}
                        </List.Item>
                        <List.Item>
                          Receive SMS:{" "}
                          {notificationSettings.receiveSms ? "Yes" : "No"}
                        </List.Item>
                      </List>
                    ) : (
                      <Text size="sm" c="dimmed">
                        Default notification settings are applied.
                      </Text>
                    )}
                  </Stack>
                </Card>
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Card withBorder radius="md" padding="md">
                  <Stack gap="sm">
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed" tt="uppercase">
                        Business verification
                      </Text>
                      <Badge
                        variant="light"
                        color={
                          businessVerification?.isVerified ? "green" : "gray"
                        }
                      >
                        {businessVerification?.isVerified
                          ? "Verified"
                          : "Not verified"}
                      </Badge>
                    </Group>
                    {businessVerification ? (
                      <Stack gap="xs">
                        <Text size="sm" fw={500}>
                          Business name:{" "}
                          <Text span c="dimmed">
                            {businessVerification.businessName ?? "—"}
                          </Text>
                        </Text>
                        <Text size="sm" fw={500}>
                          Registration number:{" "}
                          <Text span c="dimmed">
                            {businessVerification.regNumber ?? "—"}
                          </Text>
                        </Text>
                        <Text size="sm" fw={500}>
                          Verified at:{" "}
                          <Text span c="dimmed">
                            {businessVerification.verifiedAt
                              ? new Date(
                                  businessVerification.verifiedAt
                                ).toLocaleString()
                              : "—"}
                          </Text>
                        </Text>
                      </Stack>
                    ) : (
                      <Text size="sm" c="dimmed">
                        No business verification data available.
                      </Text>
                    )}
                  </Stack>
                </Card>
              </Grid.Col>
            </Grid>

            <Card withBorder radius="md" padding="md">
              <Stack gap="sm">
                <Group justify="space-between" align="center">
                  <Text size="sm" fw={600}>
                    Recent transactions
                  </Text>
                  <Button
                    component={Link}
                    href={`/dashboard/transactions?user=${userId}`}
                    variant="light"
                    size="compact-sm"
                  >
                    View all
                  </Button>
                </Group>
                {isLoadingTransactions ? (
                  <Skeleton height={160} radius="md" />
                ) : transactionsData?.data?.length ? (
                  <TransactionsTable
                    data={transactionsData.data}
                    isLoading={false}
                  />
                ) : isTransactionsError ? (
                  <Alert
                    color="red"
                    radius="md"
                    icon={<AlertCircle size={16} />}
                    title="Unable to load transactions"
                  >
                    We could not retrieve recent transactions for this user.
                  </Alert>
                ) : (
                  <Text size="sm" c="dimmed">
                    No transactions recorded for this user yet.
                  </Text>
                )}
              </Stack>
            </Card>
          </Stack>
        ) : (
          <Stack align="center" gap="sm" py="xl">
            <Text fw={600}>User not found</Text>
            <Text size="sm" c="dimmed">
              {userId
                ? `We could not locate a user with ID ${userId}.`
                : "We could not locate a user for this request."}
            </Text>
          </Stack>
        )}
      </Paper>

      {isError ? (
        <Alert
          color="red"
          radius="md"
          icon={<AlertCircle size={16} />}
          title="Unable to load user"
        >
          We could not retrieve this user. Please try refreshing.
        </Alert>
      ) : null}

      <Group justify="flex-end">
        <Button
          onClick={() => refetch()}
          leftSection={<RefreshCcw size={16} />}
          loading={isFetching}
        >
          Refresh
        </Button>
      </Group>
    </Stack>
  );
}
