import { useState, useCallback } from "react";
import "./Todos.css";
import {
  Page,
  Layout,
  LegacyCard,
  IndexTable,
  Button,
  Text,
  Badge,
  useIndexResourceState,
  TextField,
  Pagination,
  Modal,
  FormLayout,
  LegacyStack,
} from "@shopify/polaris";
import { DeleteMinor, EditMinor } from "@shopify/polaris-icons";
import { useQuery, useMutation, useQueryClient } from "react-query";

export default function Todos() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 10;
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [todoTitle, setTodoTitle] = useState("");

  // Fetch danh sách todos
  const { data, isLoading } = useQuery(
    ["todos", page, limit, search],
    async () => {
      const params = new URLSearchParams({ page, limit, search });
      const res = await fetch(`/api/todos?${params}`);
      if (!res.ok) throw new Error("Failed to fetch todos");
      return res.json();
    },
    { keepPreviousData: true }
  );

  const todos = data?.data || [];

  const createMutation = useMutation(
    async (newTodo) => {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTodo),
      });
      return res.json();
    },
    { onSuccess: () => { queryClient.invalidateQueries("todos"); handleModalClose(); } }
  );

  const updateMutation = useMutation(
    async (todo) => {
      const res = await fetch(`/api/todos/${todo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(todo),
      });
      return res.json();
    },
    { onSuccess: () => { queryClient.invalidateQueries("todos"); handleModalClose(); } }
  );

  const deleteMutation = useMutation(
    async (id) => {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      return res.json();
    },
    { onSuccess: () => queryClient.invalidateQueries("todos") }
  );

  const handleModalClose = useCallback(() => {
    setEditingTodo(null);
    setTodoTitle("");
    setIsModalOpen(false);
  }, []);

  const handleAddClick = useCallback(() => {
    setEditingTodo(null);
    setTodoTitle("");
    setIsModalOpen(true);
  }, []);

  const handleEditClick = useCallback((todo) => {
    setEditingTodo(todo);
    setTodoTitle(todo.title);
    setIsModalOpen(true);
  }, []);

  const handleSaveTodo = useCallback(() => {
    if (!todoTitle.trim()) return;
    if (editingTodo) {
      updateMutation.mutate({ ...editingTodo, title: todoTitle });
    } else {
      createMutation.mutate({ title: todoTitle, completed: false });
    }
  }, [todoTitle, editingTodo, updateMutation, createMutation]);

  const handleToggleComplete = useCallback((todo) => {
    updateMutation.mutate({ ...todo, completed: !todo.completed });
  }, [updateMutation]);

  const handleDeleteTodo = useCallback((id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      deleteMutation.mutate(id);
    }
  }, [deleteMutation]);

  const handleSearchSubmit = useCallback(() => {
    setPage(1);
    setSearch(searchInput);
  }, [searchInput]);

  const handleSearchClear = useCallback(() => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  }, []);

  const { selectedResources, allResourcesSelected, handleSelectionChange } =
    useIndexResourceState(todos);

  const rowMarkup = todos.map((todo, index) => (
    <IndexTable.Row
      id={todo.id}
      key={todo.id}
      selected={selectedResources.includes(todo.id)}
      position={index}
    >
      <IndexTable.Cell>
        <Text variant="bodyMd" fontWeight="bold" as="span">{todo.title}</Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        {todo.completed ? (
          <Badge status="success">Completed</Badge>
        ) : (
          <Badge status="attention">Pending</Badge>
        )}
      </IndexTable.Cell>
      <IndexTable.Cell>
        {todo.createdAt ? new Date(todo.createdAt).toLocaleString() : "-"}
      </IndexTable.Cell>
      <IndexTable.Cell>
        <LegacyStack spacing="tight" wrap={false}>
          <Button size="slim" onClick={() => handleToggleComplete(todo)}>
            {todo.completed ? "Pending" : "Done"}
          </Button>
          <Button
            size="slim"
            icon={EditMinor}
            onClick={() => handleEditClick(todo)}
            accessibilityLabel="Edit task"
          />
          <Button
            size="slim"
            icon={DeleteMinor}
            destructive
            onClick={() => handleDeleteTodo(todo.id)}
            accessibilityLabel="Delete task"
          />
        </LegacyStack>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <Page
      title="Todo Tasks"
      primaryAction={{ content: "Add Task", onAction: handleAddClick }}
    >
      <Layout>
        <Layout.Section>
          <LegacyCard sectioned>
            <LegacyStack>
              <LegacyStack.Item fill>
                <TextField
                  label="Search"
                  labelHidden
                  value={searchInput}
                  onChange={setSearchInput}
                  placeholder="Search by title..."
                  autoComplete="off"
                  clearButton
                  onClearButtonClick={handleSearchClear}
                />
              </LegacyStack.Item>
              <Button onClick={handleSearchSubmit}>Search</Button>
            </LegacyStack>
          </LegacyCard>

          <LegacyCard>
            <IndexTable
              resourceName={{ singular: "task", plural: "tasks" }}
              itemCount={todos.length}
              selectedItemsCount={allResourcesSelected ? "All" : selectedResources.length}
              onSelectionChange={handleSelectionChange}
              headings={[
                { title: "Title" },
                { title: "Status" },
                { title: "Created" },
                { title: "Actions" },
              ]}
              loading={isLoading}
            >
              {rowMarkup}
            </IndexTable>
            <LegacyCard.Section>
              <LegacyStack distribution="center">
                <Pagination
                  hasPrevious={page > 1}
                  onPrevious={() => setPage((p) => p - 1)}
                  hasNext={todos.length === limit}
                  onNext={() => setPage((p) => p + 1)}
                />
              </LegacyStack>
            </LegacyCard.Section>
          </LegacyCard>
        </Layout.Section>
      </Layout>

      <Modal
        open={isModalOpen}
        onClose={handleModalClose}
        title={editingTodo ? "Edit Task" : "Add New Task"}
        primaryAction={{
          content: "Save",
          onAction: handleSaveTodo,
          loading: createMutation.isLoading || updateMutation.isLoading,
        }}
        secondaryActions={[{ content: "Cancel", onAction: handleModalClose }]}
      >
        <Modal.Section>
          <FormLayout>
            <TextField
              label="Task Title"
              value={todoTitle}
              onChange={setTodoTitle}
              autoComplete="off"
            />
          </FormLayout>
        </Modal.Section>
      </Modal>
    </Page>
  );
}
