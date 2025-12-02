"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { AppShell, Burger, Button, Group, Image, NavLink, ScrollArea, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { CreditCard, Home, LogOut, Package, RadioTower, Users } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const navLinks = [
  // { label: "Home", href: "/dashboard/home", icon: Home },
  // { label: "Users", href: "/dashboard/users", icon: Users },
  { label: "Blogs", href: "/dashboard/transactions", icon: CreditCard },
  // { label: "Networks", href: "/dashboard/networks", icon: RadioTower },
  // { label: "Products", href: "/dashboard/products", icon: Package },
    { label: "Waitlist", href: "/dashboard/waitlist", icon: Package }
];

interface AdminAppShellProps {
  title?: string;
  children: ReactNode;
}

export function AdminAppShell({
  title = "Super Admin Portal",
  children
}: AdminAppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearCredentials } = useAuthStore();
  const [opened, { toggle }] = useDisclosure();

  const handleLogout = () => {
    clearCredentials();
    router.push("/");
  };

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 220,
        breakpoint: "sm",
        collapsed: { mobile: !opened }
      }}
      padding="md"
    >
      <AppShell.Header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
            />
            <Image
              src="/logo.svg"
              alt="Logo"
              w={36}
              h={36}
              fallbackSrc=""
            />
            <div>
              <Text fw={600}>{title}</Text>
              {user ? (
                <Text size="xs" c="dimmed">
                  Signed in as {user.firstName} {user.lastName}
                </Text>
              ) : null}
            </div>
          </Group>
          <Button
            variant="light"
            color="red"
            leftSection={<LogOut size={16} />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md" className="border-r border-slate-200 bg-white/60 backdrop-blur">
        <AppShell.Section pb="md">
          <Text
            fw={600}
            size="xs"
            c="dimmed"
            tt="uppercase"
            style={{ letterSpacing: 0.6 }}
          >
            Navigation
          </Text>
        </AppShell.Section>
        <AppShell.Section grow component={ScrollArea} scrollbarSize={6}>
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.href}
                  component={Link}
                  href={link.href}
                  leftSection={<Icon size={16} />}
                  active={isActive}
                  label={link.label}
                  variant="light"
                  className="rounded-md"
                  classNames={{
                    root: "transition",
                    label: "text-sm font-medium"
                  }}
                />
              );
            })}
          </nav>
        </AppShell.Section>
        {user ? (
          <AppShell.Section pt="md" className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <Text size="xs" c="dimmed">
              You are signed in as
            </Text>
            <Text fw={600} size="sm">
              {user.firstName} {user.lastName}
            </Text>
            <Text size="xs" c="blue" mt={4}>
              {user.email}
            </Text>
          </AppShell.Section>
        ) : null}
      </AppShell.Navbar>

      <AppShell.Main className="bg-slate-50/80">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8">
          {children}
        </div>
      </AppShell.Main>
    </AppShell>
  );
}
