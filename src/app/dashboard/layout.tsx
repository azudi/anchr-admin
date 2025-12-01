"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader, Stack, Text } from "@mantine/core";
import { AdminAppShell } from "@/components/AdminAppShell";
import { useAuthStore } from "@/store/authStore";
import { Role } from "@/types/user";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const { accessToken, user } = useAuthStore();

  useEffect(() => {
    if (!accessToken) {
      router.replace("/");
    }
  }, [accessToken, router]);

  const canAccess =
    user?.roles.includes(Role.SUPER_ADMIN) || user?.roles.includes(Role.ADMIN);

  useEffect(() => {
    if (accessToken && !canAccess) {
      router.replace("/");
    }
  }, [accessToken, canAccess, router]);

  if (!accessToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Stack align="center" gap="xs">
          <Loader color="blue" />
          <Text size="sm" c="dimmed">
            Redirecting to sign in…
          </Text>
        </Stack>
      </div>
    );
  }

  if (!canAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Stack align="center" gap="xs">
          <Loader color="red" />
          <Text size="sm" c="dimmed">
            You do not have sufficient permissions.
          </Text>
        </Stack>
      </div>
    );
  }

  return (
    <AdminAppShell title="Super Admin Dashboard">{children}</AdminAppShell>
  );
}
