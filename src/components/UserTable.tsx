"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Table, Badge, Group, Text } from "@mantine/core";
import { ArrowRight } from "lucide-react";
import { Role, User } from "@/types/user";

interface UserTableProps {
  data: User[];
  isLoading: boolean;
}

export function UserTable({
  data,
  isLoading
}: UserTableProps) {
  const rows = useMemo(() => {
    if (isLoading) {
      return (
        <Table.Tr>
          <Table.Td colSpan={6}>
            <div className="py-6 text-center text-sm text-slate-500">
              Loading users...
            </div>
          </Table.Td>
        </Table.Tr>
      );
    }

    if (!data.length) {
      return (
        <Table.Tr>
          <Table.Td colSpan={6}>
            <div className="py-6 text-center text-sm text-slate-500">
              No users available yet.
            </div>
          </Table.Td>
        </Table.Tr>
      );
    }

    return data.map((user) => {
      const userId = user.id ?? user._id ?? "";
      const roles = user.roles ?? [];
      return (
        <Table.Tr key={userId || user.email}>
          <Table.Td>
            <div className="font-medium text-slate-900">
              {user.firstName} {user.lastName}
            </div>
            <div className="text-xs text-slate-500">{user.email}</div>
          </Table.Td>
          <Table.Td>{user.phoneNumber ?? "—"}</Table.Td>
          <Table.Td>
            <Group gap="xs">
              {(roles.length ? roles : [Role.USER]).map((role) => (
                <Badge key={role} variant="light" color="blue">
                  {role.replace(/_/g, " ")}
                </Badge>
              ))}
            </Group>
          </Table.Td>
          <Table.Td>
            <Group gap="xs">
              <Badge color={user.isActive ? "green" : "gray"} variant="light">
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
              {user.isVerified ? (
                <Badge color="blue" variant="light">
                  Verified
                </Badge>
              ) : null}
            </Group>
          </Table.Td>
          <Table.Td>
            {user.lastLogin
              ? new Date(user.lastLogin).toLocaleString()
              : "—"}
          </Table.Td>
          <Table.Td>
            {userId ? (
              <Link
                href={`/dashboard/users/${userId}`}
                className="flex items-center gap-2 text-sm font-medium text-blue-600 transition hover:text-blue-700"
              >
                View
                <ArrowRight size={16} />
              </Link>
            ) : (
              <Text size="sm" c="dimmed">
                —
              </Text>
            )}
          </Table.Td>
        </Table.Tr>
      );
    });
  }, [data, isLoading]);

  return (
    <Table striped highlightOnHover withTableBorder withColumnBorders>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>User</Table.Th>
          <Table.Th>Phone</Table.Th>
          <Table.Th>Roles</Table.Th>
          <Table.Th>Status</Table.Th>
          <Table.Th>Last Login</Table.Th>
          <Table.Th>Details</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>{rows}</Table.Tbody>
    </Table>
  );
}
