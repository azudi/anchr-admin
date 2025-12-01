"use client";

import { useMemo, useState } from "react";
import { Title, Paper, Stack, Text, TextInput, Group, Button, Badge } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/apiClient";
import { PaginatedUsersResponse } from "@/types/user";
import { UserTable } from "@/components/UserTable";
import { PaginationControls } from "@/components/PaginationControls";

const PAGE_SIZE = 20;

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const paginationParams = useMemo(
    () => ({
      skip: (page - 1) * PAGE_SIZE,
      limit: PAGE_SIZE,
      search: searchQuery || undefined
    }),
    [page, searchQuery]
  );

  const { data, isLoading, isFetching } = useQuery<PaginatedUsersResponse>({
    queryKey: ["users", paginationParams],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedUsersResponse>("/users", {
        params: paginationParams
      });
      return response.data;
    }
  });

  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>User Management</Title>
        <Text c="dimmed" size="sm">
          View, update, or remove platform users.
        </Text>
      </div>

      <Paper radius="md" withBorder shadow="xs" p="lg">
        <Stack gap="sm">
          <Group justify="space-between" align="flex-end">
            <div>
              <Title order={4}>Manage users</Title>
              <Text size="sm" c="dimmed">
                Search by email, full name, or phone to quickly find an account.
              </Text>
            </div>
            <Badge variant="light" color={searchQuery ? "blue" : "gray"}>
              {searchQuery ? "Search applied" : "No search"}
            </Badge>
          </Group>
          <Group align="flex-end" justify="space-between" wrap="wrap">
            <TextInput
              label="Search users"
              placeholder="Enter email, name or phone"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.currentTarget.value);
                setPage(1);
              }}
              className="max-w-xl"
            />
            {searchQuery ? (
              <Button
                variant="light"
                color="gray"
                onClick={() => {
                  setSearchQuery("");
                  setPage(1);
                }}
              >
                Clear search
              </Button>
            ) : null}
          </Group>

          <UserTable data={data?.data ?? []} isLoading={isLoading} />
          <PaginationControls
            page={page}
            totalPages={data?.totalPages ?? 0}
            isLoading={isFetching}
            onPageChange={setPage}
          />
        </Stack>
      </Paper>
    </Stack>
  );
}
