"use client";

import {
  Badge,
  Button,
  CopyButton,
  Group,
  Modal,
  Paper,
  SegmentedControl,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  Title
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useMutation, useQuery } from "@tanstack/react-query";
import { KeyRound, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import apiClient from "@/lib/apiClient";
import { PaginatedUsersResponse } from "@/types/user";
import {
  PaginatedTransactionsResponse,
  Transaction
} from "@/types/transaction";
import { NetworkListResponse } from "@/types/network";

const SUMMARY_CARDS = [
  { key: "totalUsers", label: "Total users" },
  { key: "activeUsers", label: "Active users" },
  { key: "inactiveUsers", label: "Inactive users" },
  { key: "totalTransactions", label: "Total transactions" },
  { key: "pendingTransactions", label: "Pending transactions" },
  { key: "totalNetworks", label: "Networks" }
] as const;

type SummaryKey = (typeof SUMMARY_CARDS)[number]["key"];
type CryptoMode = "encrypt" | "decrypt";

export default function DashboardHome() {
  const [toolModalOpen, setToolModalOpen] = useState(false);
  const [toolMode, setToolMode] = useState<CryptoMode>("encrypt");
  const [secretKey, setSecretKey] = useState("");
  const [plainValue, setPlainValue] = useState("");
  const [encryptedValue, setEncryptedValue] = useState("");
  const [toolResult, setToolResult] = useState<string | null>(null);

  const totalUsersQuery = useQuery({
    queryKey: ["dashboard", "users", "total"],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedUsersResponse>("/users", {
        params: { limit: 1, skip: 0 }
      });
      return response.data.totalCount ?? response.data.data.length ?? 0;
    }
  });

  const activeUsersQuery = useQuery({
    queryKey: ["dashboard", "users", "active"],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedUsersResponse>("/users", {
        params: { limit: 1, skip: 0, isActive: true }
      });
      return response.data.totalCount ?? response.data.data.length ?? 0;
    }
  });

  const inactiveUsersQuery = useQuery({
    queryKey: ["dashboard", "users", "inactive"],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedUsersResponse>("/users", {
        params: { limit: 1, skip: 0, isActive: false }
      });
      return response.data.totalCount ?? response.data.data.length ?? 0;
    }
  });

  const totalTransactionsQuery = useQuery({
    queryKey: ["dashboard", "transactions", "total"],
    queryFn: async () => {
      const response =
        await apiClient.get<PaginatedTransactionsResponse>(
          "/transactions/admin/all",
          {
            params: { limit: 1, skip: 0 }
          }
        );
      return response.data.totalCount ?? response.data.data.length ?? 0;
    }
  });

  const pendingTransactionsQuery = useQuery({
    queryKey: ["dashboard", "transactions", "pending"],
    queryFn: async () => {
      const response =
        await apiClient.get<PaginatedTransactionsResponse>(
          "/transactions/admin/all",
          {
            params: { limit: 1, skip: 0, status: "pending" }
          }
        );
      return response.data.totalCount ?? response.data.data.length ?? 0;
    }
  });

  const networksQuery = useQuery({
    queryKey: ["dashboard", "networks"],
    queryFn: async () => {
      const response = await apiClient.get<NetworkListResponse>("/networks");
      return response.data.data.length;
    }
  });

  const recentTransactionsQuery = useQuery({
    queryKey: ["dashboard", "transactions", "recent"],
    queryFn: async () => {
      const response =
        await apiClient.get<PaginatedTransactionsResponse>(
          "/transactions/admin/all",
          {
            params: { limit: 5, skip: 0 }
          }
        );
      return response.data.data ?? [];
    }
  });

  const recentUsersQuery = useQuery({
    queryKey: ["dashboard", "users", "recent"],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedUsersResponse>("/users", {
        params: { limit: 5, skip: 0 }
      });
      return response.data.data;
    }
  });

  const summaryValues: Record<SummaryKey, number> = useMemo(
    () => ({
      totalUsers: totalUsersQuery.data ?? 0,
      activeUsers: activeUsersQuery.data ?? 0,
      inactiveUsers: inactiveUsersQuery.data ?? 0,
      totalTransactions: totalTransactionsQuery.data ?? 0,
      pendingTransactions: pendingTransactionsQuery.data ?? 0,
      totalNetworks: networksQuery.data ?? 0
    }),
    [
      totalUsersQuery.data,
      activeUsersQuery.data,
      inactiveUsersQuery.data,
      totalTransactionsQuery.data,
      pendingTransactionsQuery.data,
      networksQuery.data
    ]
  );

  const adminCryptoMutation = useMutation({
    mutationFn: async ({
      mode,
      value,
      key
    }: {
      mode: CryptoMode;
      value: string;
      key: string;
    }) => {
      if (mode === "encrypt") {
        const response = await apiClient.post<{ encrypted: string }>("/admin/encrypt", {
          value,
          secretKey: key
        });
        return response.data.encrypted;
      }
      const response = await apiClient.post<{ value: string }>("/admin/decrypt", {
        encryptedValue: value,
        secretKey: key
      });
      return response.data.value;
    },
    onSuccess: (data, variables) => {
      setToolResult(data);
      notifications.show({
        title: variables.mode === "encrypt" ? "Value encrypted" : "Value decrypted",
        message: "Operation completed successfully.",
        color: "green"
      });
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to process the request.";
      notifications.show({
        title: "Request failed",
        message,
        color: "red"
      });
    }
  });

  const anySummaryLoading =
    totalUsersQuery.isLoading ||
    activeUsersQuery.isLoading ||
    inactiveUsersQuery.isLoading ||
    totalTransactionsQuery.isLoading ||
    pendingTransactionsQuery.isLoading ||
    networksQuery.isLoading;

  const refreshAll = () => {
    totalUsersQuery.refetch();
    activeUsersQuery.refetch();
    inactiveUsersQuery.refetch();
    totalTransactionsQuery.refetch();
    pendingTransactionsQuery.refetch();
    networksQuery.refetch();
    recentTransactionsQuery.refetch();
    recentUsersQuery.refetch();
  };

  const openCryptoModal = () => {
    setToolModalOpen(true);
  };

  const closeCryptoModal = () => {
    setToolModalOpen(false);
    setToolResult(null);
    setSecretKey("");
    setPlainValue("");
    setEncryptedValue("");
    setToolMode("encrypt");
  };

  const handleToolSubmit = () => {
    if (!secretKey.trim()) {
      notifications.show({
        title: "Secret key required",
        message: "Please provide the 32 character secret key.",
        color: "yellow"
      });
      return;
    }

    if (toolMode === "encrypt") {
      if (!plainValue.trim()) {
        notifications.show({
          title: "Plain text required",
          message: "Enter the value you want to encrypt.",
          color: "yellow"
        });
        return;
      }

      adminCryptoMutation.mutate({
        mode: "encrypt",
        value: plainValue,
        key: secretKey
      });
      return;
    }

    if (!encryptedValue.trim()) {
      notifications.show({
        title: "Encrypted payload required",
        message: "Paste the encrypted payload you want to decrypt.",
        color: "yellow"
      });
      return;
    }

    adminCryptoMutation.mutate({
      mode: "decrypt",
      value: encryptedValue,
      key: secretKey
    });
  };

  return (
    <>
      <Stack gap="lg">
        <Paper
          radius="lg"
          p="lg"
          className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 text-white"
          shadow="sm"
        >
          <div className="pointer-events-none absolute -left-10 -top-12 h-40 w-40 rounded-full bg-white/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-12 -bottom-16 h-48 w-48 rounded-full bg-white/20 blur-3xl" />

          <Group justify="space-between" align="flex-start">
            <Stack gap="xs">
              <Title order={2} fw={700}>
                Overview
              </Title>
              <Text size="sm" fw={400} className="max-w-2xl text-white/75">
                High-level metrics for users, networks, and platform activity.
                Use this dashboard to spot trends and drill into areas that need
                attention.
              </Text>
            </Stack>
            <Group gap="xs">
              <Button
                variant="white"
                color="dark"
                leftSection={<RefreshCw size={16} />}
                onClick={refreshAll}
                loading={
                  totalUsersQuery.isFetching ||
                  totalTransactionsQuery.isFetching ||
                  recentTransactionsQuery.isFetching
                }
              >
                Refresh
              </Button>
              <Button
                variant="outline"
                color="white"
                leftSection={<KeyRound size={16} />}
                onClick={openCryptoModal}
              >
                Encrypt / Decrypt
              </Button>
            </Group>
          </Group>
        </Paper>

        <Group justify="space-between" align="stretch" wrap="wrap" gap="md">
          {SUMMARY_CARDS.map(({ key, label }) => (
            <Paper
              key={key}
              withBorder
              radius="md"
              p="lg"
              className="flex-1 min-w-[200px] bg-white shadow-xs"
            >
              <Stack gap={4}>
                <Text size="sm" c="dimmed">
                  {label}
                </Text>
                {anySummaryLoading ? (
                  <Skeleton height={28} radius="sm" />
                ) : (
                  <Text size="xl" fw={700}>
                    {summaryValues[key].toLocaleString()}
                  </Text>
                )}
              </Stack>
            </Paper>
          ))}
        </Group>

        <Group align="stretch" gap="lg">
          <Paper
            radius="md"
            withBorder
            shadow="xs"
            p="lg"
            className="flex-1 bg-white"
          >
            <Stack gap="sm">
              <Group justify="space-between">
                <Text fw={600}>Recent transactions</Text>
                <Badge color="blue" variant="light">
                  Last 5
                </Badge>
              </Group>
              {recentTransactionsQuery.isLoading ? (
                <Stack gap="xs">
                  <Skeleton height={20} />
                  <Skeleton height={20} />
                  <Skeleton height={20} />
                </Stack>
              ) : (
                <Table.ScrollContainer minWidth={520}>
                  <Table striped highlightOnHover withColumnBorders>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Reference</Table.Th>
                        <Table.Th>Amount</Table.Th>
                        <Table.Th>Status</Table.Th>
                        <Table.Th>Date</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {(recentTransactionsQuery.data ?? []).map(
                        (transaction: Transaction) => (
                          <Table.Tr key={transaction.id ?? transaction.reference}>
                            <Table.Td>
                              <Stack gap={0}>
                                <Text fw={500}>{transaction.reference}</Text>
                                <Text size="xs" c="dimmed">
                                  {transaction.type}
                                </Text>
                              </Stack>
                            </Table.Td>
                            <Table.Td>
                              ₦
                              {Number(transaction.amount ?? 0).toLocaleString()}
                            </Table.Td>
                            <Table.Td>
                              <Badge
                                color={
                                  transaction.status === "completed"
                                    ? "green"
                                    : transaction.status === "pending"
                                      ? "yellow"
                                      : transaction.status === "refunded"
                                        ? "blue"
                                        : "red"
                                }
                                variant="light"
                              >
                                {transaction.status}
                              </Badge>
                            </Table.Td>
                            <Table.Td>
                              {transaction.createdAt
                                ? new Date(transaction.createdAt).toLocaleString()
                                : "—"}
                            </Table.Td>
                          </Table.Tr>
                        )
                      )}
                      {recentTransactionsQuery.data?.length === 0 ? (
                        <Table.Tr>
                          <Table.Td colSpan={4}>
                            <div className="py-4 text-center text-sm text-slate-500">
                              No transactions recorded yet.
                            </div>
                          </Table.Td>
                        </Table.Tr>
                      ) : null}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              )}
            </Stack>
          </Paper>

          <Paper
            radius="md"
            withBorder
            shadow="xs"
            p="lg"
            className="flex-1 bg-white"
          >
            <Stack gap="sm">
              <Group justify="space-between">
                <Text fw={600}>Recent users</Text>
                <Badge color="blue" variant="light">
                  Onboarded
                </Badge>
              </Group>
              {recentUsersQuery.isLoading ? (
                <Stack gap="xs">
                  <Skeleton height={20} />
                  <Skeleton height={20} />
                  <Skeleton height={20} />
                </Stack>
              ) : (
                <Stack gap="sm">
                  {(recentUsersQuery.data ?? []).map((user) => (
                    <Group
                      key={user.id ?? user._id ?? user.email}
                      justify="space-between"
                    >
                      <Stack gap={0}>
                        <Text fw={600}>
                          {user.firstName} {user.lastName}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {user.email}
                        </Text>
                      </Stack>
                      <Badge
                        color={user.isActive ? "green" : "gray"}
                        variant="light"
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </Group>
                  ))}
                  {recentUsersQuery.data?.length === 0 ? (
                    <Text size="sm" c="dimmed">
                      No users found.
                    </Text>
                  ) : null}
                </Stack>
              )}
            </Stack>
          </Paper>
        </Group>
      </Stack>

      <Modal
        opened={toolModalOpen}
        onClose={closeCryptoModal}
        title="Encryption helper"
        radius="md"
        centered
        size="lg"
      >
        <Stack gap="md">
          <SegmentedControl
            value={toolMode}
            onChange={(value) => {
              setToolMode(value as CryptoMode);
              setToolResult(null);
              setPlainValue("");
              setEncryptedValue("");
            }}
            data={[
              { label: "Encrypt", value: "encrypt" },
              { label: "Decrypt", value: "decrypt" }
            ]}
          />
          <TextInput
            label="Secret key"
            placeholder="Enter the 32 character secret key"
            value={secretKey}
            type="password"
            onChange={(event) => setSecretKey(event.currentTarget.value)}
            required
            description="The secret key must match the one configured for Flutterwave encryption."
          />
          {toolMode === "encrypt" ? (
            <Textarea
              label="Plain text"
              placeholder="Enter the value to encrypt"
              minRows={3}
              value={plainValue}
              onChange={(event) => setPlainValue(event.currentTarget.value)}
              required
            />
          ) : (
            <Textarea
              label="Encrypted payload"
              placeholder="Paste the encrypted payload to decrypt"
              minRows={3}
              value={encryptedValue}
              onChange={(event) => setEncryptedValue(event.currentTarget.value)}
              required
            />
          )}
          <Group justify="flex-end">
            <Button variant="subtle" color="gray" onClick={closeCryptoModal}>
              Cancel
            </Button>
            <Button onClick={handleToolSubmit} loading={adminCryptoMutation.isPending}>
              {toolMode === "encrypt" ? "Encrypt value" : "Decrypt value"}
            </Button>
          </Group>
          {toolResult ? (
            <Paper withBorder radius="md" p="md">
              <Group justify="space-between" align="flex-start">
                <div>
                  <Text fw={600}>
                    {toolMode === "encrypt" ? "Encrypted payload" : "Decrypted value"}
                  </Text>
                  <Text size="sm" mt={4} style={{ wordBreak: "break-all" }}>
                    {toolResult}
                  </Text>
                </div>
                <CopyButton value={toolResult} timeout={2000}>
                  {({ copied, copy }) => (
                    <Button size="xs" variant="light" color={copied ? "green" : "blue"} onClick={copy}>
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  )}
                </CopyButton>
              </Group>
            </Paper>
          ) : null}
        </Stack>
      </Modal>
    </>
  );
}
