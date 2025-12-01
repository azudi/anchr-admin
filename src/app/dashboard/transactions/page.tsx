"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Badge,
  Button,
  Divider,
  Grid,
  Group,
  Paper,
  Select,
  Stack,
  Text,
  TextInput,
  Title
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
import {
  PaginatedTransactionsResponse,
  TransactionStatus,
  TransactionType
} from "@/types/transaction";
import { TransactionsTable } from "@/components/TransactionsTable";
import { PaginationControls } from "@/components/PaginationControls";
import { Filter, RefreshCcw } from "lucide-react";

const PAGE_SIZE = 20;

const statusOptions: { label: string; value: string }[] = [
  { label: "Active", value: "active" },
  { label: "In-Active", value: "in-active" },
];

const typeOptions: { label: string; value: TransactionType }[] = [
  { label: "Airtime", value: "airtime" },
  { label: "Data", value: "data" },
  { label: "Bills", value: "bill" },
  { label: "Cable", value: "cable" },
  { label: "Wallet Top up", value: "topUp" },
  { label: "Withdrawals", value: "withdrawal" },
  { label: "EPins", value: "epins" }
];

interface FiltersState {
  type?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  reference?: string;
  includeInactive?: string
}

export default function TransactionsPage() {
  const router = useRouter()
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FiltersState>({});
  const [draftFilters, setDraftFilters] = useState<FiltersState>({});
  const [userFilter, setUserFilter] = useState<string | undefined>(undefined);
  const searchParams = useSearchParams();
  const searchParamsKey = searchParams.toString();

  const params = useMemo(() => {
    const pagination = {
      skip: (page - 1) * PAGE_SIZE,
      limit: PAGE_SIZE
    };

    const filterParams: Record<string, string | number | undefined> = {};

    if (filters.type) {
      filterParams.type = filters.type;
    }
    if (filters.startDate) {
      filterParams.startDate = filters.startDate;
    }
    if (filters.endDate) {
      filterParams.endDate = filters.endDate;
    }
    if (filters.reference) {
      filterParams.reference = filters.reference;
    }
    if (userFilter) {
      filterParams.user = userFilter;
    }

    return {
      ...pagination,
      ...filterParams,
      includeInactive: draftFilters?.status && (draftFilters?.status == "active" ? "false" : "true")
    };
  }, [page, filters, userFilter, draftFilters]);

  const { data, isLoading, isFetching } = useQuery<PaginatedTransactionsResponse>({
    queryKey: ["blogs", params],
    queryFn: async () => {
      const response =
        await apiClient.get<PaginatedTransactionsResponse>(
          "/blog",
          {
            params
          }
        );
      return response.data;
    },
    placeholderData: (previousData) => previousData
  });

  const activeFilters = Object.values(filters).filter(Boolean).length;
  const totalActiveFilters = activeFilters + (userFilter ? 1 : 0);
  const totalCount = data?.totalCount ?? 0;
  const showingCount = data?.data?.length ?? 0;

  useEffect(() => {
    const params = new URLSearchParams(searchParamsKey);
    const referenceParam = params.get("reference") || undefined;
    const userParam = params.get("user") || undefined;

    setFilters((prev) => {
      if (prev.reference === referenceParam) {
        return prev;
      }
      return {
        ...prev,
        reference: referenceParam
      };
    });

    setDraftFilters((prev) => {
      if (prev.reference === referenceParam) {
        return prev;
      }
      return {
        ...prev,
        reference: referenceParam
      };
    });

    setUserFilter((prev) => {
      if (prev === userParam) {
        return prev;
      }
      return userParam || undefined;
    });

    if (referenceParam || userParam) {
      setPage(1);
    }
  }, [searchParamsKey]);

  return (
    <Stack gap="lg">
      <Paper
        radius="lg"
        p="lg"
        className="relative overflow-hidden bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-500 text-white"
        shadow="sm"
      >
        <div className="pointer-events-none absolute -left-8 -top-10 h-40 w-40 rounded-full bg-white/10 blur-xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <Stack gap="xs">
          <div>
            <Badge color="white" variant="light" radius="sm">
              Operations
            </Badge>
          </div>
          <Title order={2} fw={700}>
            Blogs overview
          </Title>
          <Text size="sm" fw={400} className="max-w-xl text-white/80">
            Monitor Blogs, apply precise filters, and
            drill into transaction level detail for audits or support.
          </Text>
        </Stack>
        <Group mt="lg" gap="xl">
          <Stack gap={4}>
            <Text size="xs" c="white" className="uppercase tracking-wide">
              Total Blogs
            </Text>
            <Text size="xl" fw={700}>
              {totalCount.toLocaleString()}
            </Text>
          </Stack>
          <Divider orientation="vertical" color="white" />
          <Stack gap={4}>
            <Text size="xs" c="white" className="uppercase tracking-wide">
              Showing on this page
            </Text>
            <Text size="xl" fw={700}>
              {showingCount.toLocaleString()}
            </Text>
          </Stack>
        </Group>
      </Paper>

      <div className="flex justify-end my-4">
        <Button
          leftSection={<Filter size={16} />}
          onClick={() => { router.push("/dashboard/transactions/new-blog")}}
        >
          Create Blog
        </Button>
      </div>

      <Paper withBorder radius="lg" shadow="xs" p="lg" className="bg-white">
        <Stack gap="sm">
          <Grid gutter="md" align="end">
            <Grid.Col span={{ base: 12, md: 4 }}>
              <Stack gap={4}>
                <Title order={4}>Filter Blogs</Title>
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 4 }}>
              <Group justify="flex-end" gap="sm">
                <Badge color={totalActiveFilters ? "blue" : "gray"} variant="light">
                  {totalActiveFilters
                    ? `${totalActiveFilters} filter${totalActiveFilters > 1 ? "s" : ""} active`
                    : "No filters applied"}
                </Badge>
                <Button
                  variant="light"
                  color="gray"
                  leftSection={<RefreshCcw size={16} />}
                  onClick={() => {
                    setDraftFilters({});
                    setFilters({});
                    setUserFilter(undefined);
                    setPage(1);
                  }}
                >
                  Reset
                </Button>
                {userFilter ? (
                  <Button
                    variant="light"
                    color="violet"
                    onClick={() => {
                      setUserFilter(undefined);
                      setPage(1);
                    }}
                  >
                    Clear user filter
                  </Button>
                ) : null}
                <Button
                  leftSection={<Filter size={16} />}
                  onClick={() => {
                    setFilters({ ...draftFilters });
                    setPage(1);
                  }}
                  loading={isFetching}
                >
                  Apply filters
                </Button>
              </Group>
            </Grid.Col>
          </Grid>

          {userFilter ? (
            <Text size="sm" c="dimmed">
              Showing blogs for user ID <Badge color="violet" variant="light">{userFilter}</Badge>
            </Text>
          ) : null}

          <Grid gutter="md">
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Select
                label="Status"
                placeholder="Any"
                data={statusOptions}
                value={draftFilters.status}
                clearable
                onChange={(value) => {
                  setDraftFilters((prev) => ({
                    ...prev,
                    status: value as TransactionStatus | undefined
                  }));
                }}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <TextInput
                label="Start date"
                placeholder="Select start date"
                type="date"
                value={draftFilters.startDate ?? ""}
                onChange={(event) => {
                  const value = event.currentTarget.value || undefined;
                  setDraftFilters((prev) => ({ ...prev, startDate: value }));
                }}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <TextInput
                label="End date"
                placeholder="Select end date"
                type="date"
                value={draftFilters.endDate ?? ""}
                onChange={(event) => {
                  const value = event.currentTarget.value || undefined;
                  setDraftFilters((prev) => ({ ...prev, endDate: value }));
                }}
              />
            </Grid.Col>
          </Grid>
        </Stack>
      </Paper>

      <Paper radius="md" withBorder shadow="xs" p="lg">
        <TransactionsTable
          data={data?.data ?? []}
          isLoading={isLoading && !isFetching}
        />
        <PaginationControls
          page={page}
          totalPages={data?.totalPages ?? 0}
          isLoading={isFetching}
          onPageChange={setPage}
        />
      </Paper>
    </Stack>
  );
}
