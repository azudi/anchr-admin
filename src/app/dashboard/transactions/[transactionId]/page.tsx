"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Button,
  Accordion,
  Code,
  ScrollArea,
  Divider,
  Grid,
  Group,
  Paper,
  Skeleton,
  Stack,
  Text,
  Title,
  CopyButton,
  ActionIcon,
  Card
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Check, Copy, RefreshCcw } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { TransactionDetail } from "@/types/transaction";
import BlogCreation from "@/components/blog-create";

export default function TransactionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const rawTransactionId = params?.transactionId;
  const transactionId = Array.isArray(rawTransactionId)
    ? rawTransactionId[0]
    : (rawTransactionId as string | undefined);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch
  } = useQuery({
    queryKey: ["transaction-detail", transactionId],
    queryFn: async () => {
      const response = await apiClient.get<any>(
        `blog/${transactionId}`
      );
      return response.data;
    },
    enabled: Boolean(transactionId)
  });

  const transaction = data;

  const statusColor = useMemo(() => {
    if (!transaction) {
      return "gray";
    }
    switch (transaction.status) {
      case "completed":
        return "green";
      case "pending":
        return "yellow";
      case "refunded":
        return "blue";
      default:
        return "red";
    }
  }, [transaction]);

  const providerReference = useMemo(() => {
    if (!transaction) {
      return "—";
    }

    const metadataRef =
      transaction.metadata && typeof transaction.metadata === "object"
        ? (transaction.metadata as Record<string, unknown>)
        : undefined;

    const derived =
      transaction.providerReference ??
      (metadataRef?.["providerReference"] as string | undefined) ??
      (metadataRef?.["providerRef"] as string | undefined) ??
      (metadataRef?.["reference"] as string | undefined);

    return derived ? String(derived) : "—";
  }, [transaction]);

  const amountDisplay = useMemo(() => {
    if (!transaction) {
      return "₦0.00";
    }
    return `₦${Number(transaction.amount ?? 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }, [transaction]);

  const chargesDisplay = useMemo(() => {
    if (!transaction) {
      return "—";
    }

    const rawCharges =
      transaction.charges ??
      (transaction.metadata && typeof transaction.metadata === "object"
        ? (transaction.metadata as Record<string, unknown>)["charges"]
        : undefined);

    const numericCharges =
      typeof rawCharges === "number"
        ? rawCharges
        : typeof rawCharges === "string" && rawCharges.trim()
          ? Number(rawCharges)
          : undefined;

    if (numericCharges === undefined || Number.isNaN(numericCharges)) {
      return "—";
    }

    return `₦${Number(numericCharges).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }, [transaction]);

  const metadataEntries = useMemo(() => {
    if (!transaction?.metadata) {
      return [];
    }
    return Object.entries(transaction.metadata);
  }, [transaction]);

  const renderSkeleton = () => (
    <Stack gap="md">
      <Skeleton height={32} width={180} radius="sm" />
      <Skeleton height={16} width={260} radius="sm" />
      <Grid gutter="md">
        {Array.from({ length: 4 }).map((_, index) => (
          <Grid.Col span={{ base: 12, md: 6 }} key={`detail-skeleton-${index}`}>
            <Card withBorder radius="md" padding="md">
              <Skeleton height={12} mb="sm" radius="sm" />
              <Skeleton height={18} radius="sm" />
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </Stack>
  );

  return (
    <Stack gap="lg">
      <Button
        variant="subtle"
        leftSection={<ArrowLeft size={16} />}
        onClick={() => router.push("/dashboard/transactions")}
        style={{ alignSelf: "flex-start" }}
      >
        Back to Blogs
      </Button>

      <Paper withBorder radius="lg" p="lg" shadow="xs">
        {isLoading ? (
          renderSkeleton()
        ) : transaction ? (
          <Stack gap="lg">
              <BlogCreation blog={data} id={transactionId}/>
          </Stack>
        ) : (
          <Stack align="center" gap="sm" py="xl">
            <Text fw={600}>Transaction not found</Text>
            <Text size="sm" c="dimmed">
              {transactionId
                ? `We could not locate a transaction with ID ${transactionId}.`
                : "We could not locate a transaction for this request."}
            </Text>
          </Stack>
        )}
      </Paper>

      {isError ? (
        <Alert
          color="red"
          radius="md"
          icon={<AlertCircle size={16} />}
          title="Unable to load transaction"
        >
          We could not retrieve this transaction. Please try refreshing.
        </Alert>
      ) : null}
    </Stack>
  );
}
