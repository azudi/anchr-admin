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

export default function TransactionNewPage() {
  const router = useRouter();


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

          <Stack gap="lg">
              <BlogCreation/>
          </Stack>

      </Paper>
    </Stack>
  );
}
