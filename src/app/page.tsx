"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Anchor,
  Button,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title
} from "@mantine/core";
import { useMutation } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import apiClient from "@/lib/apiClient";
import { useAuthStore } from "@/store/authStore";
import { Role } from "@/types/user";

interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
}

interface ProfileResponse {
  _id?: string;
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  roles?: Role[];
}

export default function LoginPage() {
  const router = useRouter();
  const { accessToken, setCredentials } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (accessToken) {
      router.replace("/dashboard/transactions");
    }
  }, [accessToken, router]);

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { data } = await apiClient.post<LoginResponse>(
        "/auth/login",
        credentials
      );

      const { data: profile } = await apiClient.get<ProfileResponse>(
        "users/profile",
        {
          headers: {
            Authorization: `Bearer ${data.accessToken}`
          }
        }
      );

      return {
        tokens: data,
        profile
      };
    },
    onSuccess: ({ tokens, profile }) => {
      const roles = profile.roles ?? [Role.USER];
      setCredentials({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: {
          id: profile._id ?? profile.id ?? "",
          email: profile.email,
          firstName: profile.firstName,
          lastName: profile.lastName,
          roles
        }
      });
      notifications.show({
        title: "Signed in",
        message: "Welcome back!",
        color: "green"
      });
      router.push("/dashboard/transactions");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to sign in. Please check your credentials.";
      notifications.show({
        title: "Login failed",
        message,
        color: "red"
      });
    }
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Paper withBorder shadow="md" radius="lg" p="xl" className="w-full max-w-md">
        <Stack gap="lg">
          <Title order={2} ta="center">
            Super Admin Sign In
          </Title>
          <Text c="dimmed" ta="center">
            Use your administrator credentials to access the control panel.
          </Text>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              loginMutation.mutate({ email, password });
            }}
          >
            <Stack gap="sm">
              <TextInput
                label="Email"
                placeholder="admin@example.com"
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
              />
              <PasswordInput
                label="Password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(event) => setPassword(event.currentTarget.value)}
              />
              <Button
                type="submit"
                loading={loginMutation.isPending}
                fullWidth
              >
                Sign in
              </Button>
            </Stack>
          </form>

        </Stack>
      </Paper>
    </div>
  );
}
