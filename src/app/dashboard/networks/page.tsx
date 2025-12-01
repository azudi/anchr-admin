"use client";

import { useMemo, useState } from "react";
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Modal,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit2, Plus, RefreshCw, Trash2 } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { Network, NetworkListResponse } from "@/types/network";

type ModalMode = "create" | "edit";

interface NetworkFormState {
  name: string;
  provider: string;
  networkLogo: string;
  isDataActive: boolean;
  isAirtimeActive: boolean;
}

const defaultFormState: NetworkFormState = {
  name: "",
  provider: "",
  networkLogo: "",
  isDataActive: true,
  isAirtimeActive: true
};

export default function NetworksPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [editingNetwork, setEditingNetwork] = useState<Network | null>(null);
  const [formState, setFormState] = useState<NetworkFormState>(defaultFormState);

  const { data, isLoading, isFetching } = useQuery<NetworkListResponse>({
    queryKey: ["networks"],
    queryFn: async () => {
      const response = await apiClient.get<NetworkListResponse>("/networks");
      return response.data;
    }
  });

  const networks = useMemo(() => data?.data ?? [], [data]);

  const closeModal = () => {
    setModalOpen(false);
    setEditingNetwork(null);
    setFormState(defaultFormState);
  };

  const openCreateModal = () => {
    setModalMode("create");
    setFormState(defaultFormState);
    setModalOpen(true);
  };

  const openEditModal = (network: Network) => {
    setModalMode("edit");
    setEditingNetwork(network);
    setFormState({
      name: network.name,
      provider: network.provider,
      networkLogo: network.networkLogo,
      isDataActive: network.isDataActive,
      isAirtimeActive: network.isAirtimeActive
    });
    setModalOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: async (payload: NetworkFormState) => {
      const response = await apiClient.post("/networks", payload);
      return response.data;
    },
    onSuccess: () => {
      notifications.show({
        title: "Network created",
        message: "The network was created successfully.",
        color: "green"
      });
      queryClient.invalidateQueries({ queryKey: ["networks"] });
      closeModal();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to create network.";
      notifications.show({
        title: "Create failed",
        message,
        color: "red"
      });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      payload
    }: {
      id: string;
      payload: NetworkFormState;
    }) => {
      const response = await apiClient.patch(`/networks/${id}`, payload);
      return response.data;
    },
    onSuccess: () => {
      notifications.show({
        title: "Network updated",
        message: "Changes saved successfully.",
        color: "green"
      });
      queryClient.invalidateQueries({ queryKey: ["networks"] });
      closeModal();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to update network.";
      notifications.show({
        title: "Update failed",
        message,
        color: "red"
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/networks/${id}`);
    },
    onSuccess: () => {
      notifications.show({
        title: "Network deleted",
        message: "The network was removed.",
        color: "green"
      });
      queryClient.invalidateQueries({ queryKey: ["networks"] });
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to delete network.";
      notifications.show({
        title: "Delete failed",
        message,
        color: "red"
      });
    }
  });

  const handleSubmit = () => {
    if (modalMode === "create") {
      createMutation.mutate(formState);
      return;
    }

    const id = editingNetwork?.id ?? editingNetwork?._id;
    if (!id) {
      notifications.show({
        title: "Update failed",
        message: "Unable to determine network identifier.",
        color: "red"
      });
      return;
    }

    updateMutation.mutate({ id, payload: formState });
  };

  const handleDelete = (network: Network) => {
    const id = network.id ?? network._id;
    if (!id) {
      notifications.show({
        title: "Delete failed",
        message: "Unable to determine network identifier.",
        color: "red"
      });
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${network.name}?`
    );
    if (!confirmed) {
      return;
    }
    deleteMutation.mutate(id);
  };

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <Stack gap="lg">
        <Paper
          radius="lg"
          p="lg"
          className="relative overflow-hidden bg-gradient-to-r from-indigo-500 via-blue-500 to-sky-500 text-white"
          shadow="sm"
        >
          <div className="pointer-events-none absolute -left-10 -top-12 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-12 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />

          <Stack gap="xs">
            <Title order={2} fw={700}>
              Networks
            </Title>
            <Text size="sm" fw={400} className="max-w-xl text-white/75">
              Manage telecom networks, toggle availability, and update branding
              assets from a single place.
            </Text>
          </Stack>

          <Group mt="lg" gap="sm">
            <Button
              leftSection={<Plus size={16} />}
              onClick={openCreateModal}
              color="white"
              variant="light"
            >
              Add network
            </Button>
            <Button
              variant="subtle"
              color="white"
              leftSection={<RefreshCw size={16} />}
              onClick={() => queryClient.invalidateQueries({ queryKey: ["networks"] })}
              loading={isFetching}
            >
              Refresh
            </Button>
          </Group>
        </Paper>

        <Paper radius="lg" withBorder shadow="xs" p="lg" className="bg-white">
          {isLoading ? (
            <Stack gap="sm">
              <Skeleton height={20} />
              <Skeleton height={20} />
              <Skeleton height={20} />
            </Stack>
          ) : (
            <Table.ScrollContainer minWidth={720}>
              <Table striped highlightOnHover withColumnBorders className="overflow-hidden rounded-lg border border-slate-200">
                <Table.Thead className="bg-slate-50">
                  <Table.Tr>
                    <Table.Th>Name</Table.Th>
                    <Table.Th>Provider</Table.Th>
                    <Table.Th>Data active</Table.Th>
                    <Table.Th>Airtime active</Table.Th>
                    <Table.Th>Logo</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {networks.length ? (
                    networks.map((network) => {
                      const id = network.id ?? network._id ?? network.name;
                      return (
                        <Table.Tr key={id}>
                          <Table.Td>
                            <Stack gap={2}>
                              <Text fw={600}>{network.name}</Text>
                              <Text size="xs" c="dimmed">
                                Created{" "}
                                {network.createdAt
                                  ? new Date(network.createdAt).toLocaleDateString()
                                  : "—"}
                              </Text>
                            </Stack>
                          </Table.Td>
                          <Table.Td>{network.provider}</Table.Td>
                          <Table.Td>
                            <Badge
                              color={network.isDataActive ? "green" : "gray"}
                              variant="light"
                            >
                              {network.isDataActive ? "Active" : "Inactive"}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Badge
                              color={network.isAirtimeActive ? "green" : "gray"}
                              variant="light"
                            >
                              {network.isAirtimeActive ? "Active" : "Inactive"}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Text
                              size="xs"
                              c="blue"
                              component="a"
                              href={network.networkLogo}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View logo
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => openEditModal(network)}
                              >
                                <Edit2 size={16} />
                              </ActionIcon>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleDelete(network)}
                                loading={deleteMutation.isPending}
                              >
                                <Trash2 size={16} />
                              </ActionIcon>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      );
                    })
                  ) : (
                    <Table.Tr>
                      <Table.Td colSpan={6}>
                        <div className="py-6 text-center text-sm text-slate-500">
                          No networks configured yet.
                        </div>
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          )}
        </Paper>
      </Stack>

      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={modalMode === "create" ? "Add network" : "Edit network"}
        radius="md"
        centered
      >
        <Stack gap="sm">
          <TextInput
            label="Name"
            placeholder="e.g. MTN"
            required
            value={formState.name}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, name: event.currentTarget.value }))
            }
          />
          <TextInput
            label="Provider key"
            placeholder="e.g. mtn"
            required
            value={formState.provider}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                provider: event.currentTarget.value
              }))
            }
          />
          <TextInput
            label="Logo URL"
            placeholder="https://example.com/logo.png"
            required
            value={formState.networkLogo}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                networkLogo: event.currentTarget.value
              }))
            }
          />
          <Group>
            <Switch
              label="Data services active"
              checked={formState.isDataActive}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  isDataActive: event.currentTarget.checked
                }))
              }
            />
            <Switch
              label="Airtime services active"
              checked={formState.isAirtimeActive}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  isAirtimeActive: event.currentTarget.checked
                }))
              }
            />
          </Group>
          <Group justify="flex-end" gap="sm">
            <Button variant="subtle" color="gray" onClick={closeModal}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={isSubmitting}>
              {modalMode === "create" ? "Create network" : "Save changes"}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
