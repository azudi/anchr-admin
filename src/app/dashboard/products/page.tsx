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
import { Edit2, Package, Plus, RefreshCw, Trash2 } from "lucide-react";
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct
} from "@/lib/products";
import { PaginationControls } from "@/components/PaginationControls";
import { Product, ProductPayload } from "@/types/product";

type ModalMode = "create" | "edit";

const PAGE_SIZE = 20;

const defaultFormState: ProductPayload = {
  name: "",
  productValue: "",
  isActive: true
};

export default function ProductsPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [onlyActive, setOnlyActive] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formState, setFormState] = useState<ProductPayload>(defaultFormState);

  const queryParams = useMemo(
    () => ({
      skip: (page - 1) * PAGE_SIZE,
      limit: PAGE_SIZE,
      isActive: onlyActive ? true : undefined
    }),
    [page, onlyActive]
  );

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", queryParams],
    queryFn: () => fetchProducts(queryParams)
  });

  const products = data?.data ?? [];
  const totalPages = data?.totalPages ?? (products.length ? 1 : 0);

  const closeModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
    setFormState(defaultFormState);
  };

  const openCreateModal = () => {
    setModalMode("create");
    setFormState(defaultFormState);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setModalMode("edit");
    setEditingProduct(product);
    setFormState({
      name: product.name,
      productValue: product.productValue,
      isActive: product.isActive
    });
    setModalOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      notifications.show({
        title: "Product created",
        message: "The product was created successfully.",
        color: "green"
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      closeModal();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to create product.";
      notifications.show({
        title: "Create failed",
        message,
        color: "red"
      });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: { id: string; values: Partial<ProductPayload> }) => {
      return updateProduct(payload.id, payload.values);
    },
    onSuccess: () => {
      notifications.show({
        title: "Product updated",
        message: "Changes saved successfully.",
        color: "green"
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      closeModal();
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to update product.";
      notifications.show({
        title: "Update failed",
        message,
        color: "red"
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      notifications.show({
        title: "Product deleted",
        message: "The product was removed successfully.",
        color: "green"
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ??
        error?.message ??
        "Unable to delete product.";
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

    const id = editingProduct?.id ?? editingProduct?._id;
    if (!id) {
      notifications.show({
        title: "Update failed",
        message: "Unable to determine product identifier.",
        color: "red"
      });
      return;
    }

    const payload: Partial<ProductPayload> = {
      name: formState.name,
      productValue: formState.productValue,
      isActive: formState.isActive
    };

    updateMutation.mutate({ id, values: payload });
  };

  const handleDelete = (product: Product) => {
    const id = product.id ?? product._id;
    if (!id) {
      notifications.show({
        title: "Delete failed",
        message: "Unable to determine product identifier.",
        color: "red"
      });
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete the product "${product.name}"?`
    );
    if (!confirmed) {
      return;
    }

    deleteMutation.mutate(id);
  };

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending;

  const rows = useMemo(() => {
    if (isLoading) {
      return (
        <Table.Tr>
          <Table.Td colSpan={5}>
            <div className="py-6 text-center text-sm text-slate-500">
              Loading products...
            </div>
          </Table.Td>
        </Table.Tr>
      );
    }

    if (!products.length) {
      return (
        <Table.Tr>
          <Table.Td colSpan={5}>
            <div className="py-6 text-center text-sm text-slate-500">
              No products available yet.
            </div>
          </Table.Td>
        </Table.Tr>
      );
    }

    return products.map((product) => {
      const id = product.id ?? product._id ?? product.name;
      return (
        <Table.Tr key={id}>
          <Table.Td>
            <Stack gap={2}>
              <Text fw={600}>{product.name}</Text>
              <Text size="xs" c="dimmed">
                ID: {product._id ?? product.id ?? "—"}
              </Text>
            </Stack>
          </Table.Td>
          <Table.Td>
            <Text size="sm" fw={500}>
              {product.productValue}
            </Text>
          </Table.Td>
          <Table.Td>
            <Badge color={product.isActive ? "green" : "gray"} variant="light">
              {product.isActive ? "Active" : "Inactive"}
            </Badge>
          </Table.Td>
          <Table.Td>
            <Stack gap={2}>
              <Text size="xs" c="dimmed">
                Created:{" "}
                {product.createdAt
                  ? new Date(product.createdAt).toLocaleString()
                  : "—"}
              </Text>
              <Text size="xs" c="dimmed">
                Updated:{" "}
                {product.updatedAt
                  ? new Date(product.updatedAt).toLocaleString()
                  : "—"}
              </Text>
            </Stack>
          </Table.Td>
          <Table.Td>
            <Group gap="xs">
              <ActionIcon
                variant="subtle"
                color="blue"
                onClick={() => openEditModal(product)}
              >
                <Edit2 size={16} />
              </ActionIcon>
              <ActionIcon
                variant="subtle"
                color="red"
                onClick={() => handleDelete(product)}
                loading={deleteMutation.isPending}
              >
                <Trash2 size={16} />
              </ActionIcon>
            </Group>
          </Table.Td>
        </Table.Tr>
      );
    });
  }, [deleteMutation.isPending, isLoading, products]);

  return (
    <>
      <Stack gap="lg">
        <Paper
          radius="lg"
          p="lg"
          className="relative overflow-hidden bg-gradient-to-r from-pink-500 via-rose-500 to-orange-500 text-white"
          shadow="sm"
        >
          <div className="pointer-events-none absolute -left-10 -top-12 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-12 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />

          <Stack gap="xs">
            <Group gap="sm">
              <Package size={28} />
              <Title order={2} fw={700}>
                Products
              </Title>
            </Group>
            <Text size="sm" fw={400} className="max-w-xl text-white/75">
              Manage catalogue items, control availability, and keep product metadata
              up-to-date.
            </Text>
          </Stack>

          <Group mt="lg" gap="sm">
            <Button
              leftSection={<Plus size={16} />}
              onClick={openCreateModal}
              color="white"
              variant="light"
            >
              Add product
            </Button>
            <Button
              variant="subtle"
              color="white"
              leftSection={<RefreshCw size={16} />}
              onClick={() => queryClient.invalidateQueries({ queryKey: ["products"] })}
              loading={isFetching}
            >
              Refresh
            </Button>
            <Switch
              size="md"
              color="white"
              label="Show active products only"
              checked={onlyActive}
              onChange={(event) => {
                setOnlyActive(event.currentTarget.checked);
                setPage(1);
              }}
            />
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
                    <Table.Th>Value</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Timestamps</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>{rows}</Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          )}

          <PaginationControls
            page={page}
            totalPages={totalPages}
            isLoading={isFetching}
            onPageChange={setPage}
          />
        </Paper>
      </Stack>

      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={modalMode === "create" ? "Add product" : "Edit product"}
        radius="md"
        centered
      >
        <Stack gap="sm">
          <TextInput
            label="Name"
            placeholder="e.g. Airtime"
            required
            value={formState.name}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                name: event.currentTarget.value
              }))
            }
          />
          <TextInput
            label="Product value"
            placeholder="e.g. airtime"
            required
            value={formState.productValue}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                productValue: event.currentTarget.value
              }))
            }
          />
          <Switch
            label="Active"
            checked={formState.isActive}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                isActive: event.currentTarget.checked
              }))
            }
          />
          <Group justify="flex-end" gap="sm">
            <Button variant="subtle" color="gray" onClick={closeModal}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={isSubmitting}>
              {modalMode === "create" ? "Create product" : "Save changes"}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
