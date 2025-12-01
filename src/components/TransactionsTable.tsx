"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Badge, Group, Table, Text } from "@mantine/core";
import { Inbox, MoveRight } from "lucide-react";
import { Transaction } from "@/types/transaction";

interface TransactionsTableProps {
  data: any[];
  isLoading: boolean;
}

export function TransactionsTable({
  data,
  isLoading
}: TransactionsTableProps) {
  const rows = useMemo(() => {
    if (isLoading) {
      return (
        <Table.Tr>
          <Table.Td colSpan={6}>
            <div className="py-6 text-center text-sm text-slate-500">
              Loading transactions...
            </div>
          </Table.Td>
        </Table.Tr>
      );
    }

    if (!data.length) {
      return (
        <Table.Tr>
          <Table.Td colSpan={6}>
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <div className="rounded-full bg-slate-100 p-3 text-slate-400">
                <Inbox size={20} />
              </div>
              <Text size="sm" c="dimmed">
                No Blogs recorded yet.
              </Text>
              <Text size="xs" c="dimmed">
                Adjust your filters or check back later.
              </Text>
            </div>
          </Table.Td>
        </Table.Tr>
      );
    }

    return data.map((transaction) => {
      const transactionId = transaction.id ?? transaction._id;
      return (
        <Table.Tr key={transactionId ?? transaction.reference}>
        <Table.Td>
          <Group gap="xs" wrap="nowrap">
            <span className="font-medium text-slate-900">
              {`${transaction?.author?.firstName} ${transaction?.author?.lastName}`}
            </span>
            <Badge radius="sm" variant="light">
              {transaction.type}
            </Badge>
          </Group>
        </Table.Td>
        <Table.Td>
          {transaction.createdAt
            ? new Date(transaction.createdAt).toLocaleString()
            : "—"}
        </Table.Td>
        <Table.Td>
           <Badge
            color={
              transaction.isActive  ? "green" : "red"
            }
            variant="light"
          >
            {transaction.isActive ? "Active" : 'In-active'}
          </Badge>
        </Table.Td>
        <Table.Td>{transaction?.title ?? "—"}</Table.Td>
        <Table.Td>
          <span className="flex gap-2">
            {transactionId ? (
            <Link
              href={`/dashboard/transactions/${transactionId}`}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 transition hover:text-blue-700"
            >
              View
              <MoveRight size={16} />
            </Link>
          ) : (
            <Text size="sm" c="dimmed">
              —
            </Text>
          )}

              {transactionId ? (
            <Link
              href={`/dashboard/transactions/${transactionId}`}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 transition hover:text-blue-700"
            >
              Edit
            </Link>
          ) : (
            <Text size="sm" c="dimmed">
              —
            </Text>
          )}
          </span>
        </Table.Td>
      </Table.Tr>
    );
    });
  }, [data, isLoading]);

  return (
    <Table.ScrollContainer minWidth={700}>
      <Table
        striped
        highlightOnHover
        withColumnBorders
        className="overflow-hidden rounded-lg border border-slate-200"
      >
        <Table.Thead className="bg-slate-50">
          <Table.Tr>
            <Table.Th>Author</Table.Th>
            <Table.Th>Date</Table.Th>
            <Table.Th>Status</Table.Th>
            <Table.Th>Title</Table.Th>
            <Table.Th>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>{rows}</Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
