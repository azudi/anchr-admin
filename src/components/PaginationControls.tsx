"use client";

import { Button, Group, Text } from "@mantine/core";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
}

export function PaginationControls({
  page,
  totalPages,
  isLoading = false,
  onPageChange
}: PaginationControlsProps) {
  return (
    <Group justify="space-between" mt="md">
      <Button
        leftSection={<ChevronLeft size={16} />}
        variant="default"
        disabled={page <= 1 || isLoading}
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        Previous
      </Button>
      <Text size="sm" c="dimmed">
        Page {totalPages ? Math.min(page, totalPages) : page} of {Math.max(totalPages, 1)}
      </Text>
      <Button
        rightSection={<ChevronRight size={16} />}
        variant="default"
        disabled={totalPages === 0 || page >= totalPages || isLoading}
        onClick={() =>
          onPageChange(totalPages ? Math.min(totalPages, page + 1) : page + 1)
        }
      >
        Next
      </Button>
    </Group>
  );
}
