import { useTodosBySalon, useCreateTodoMutation, useUpdateTodoMutation, useDeleteTodoMutation } from "../../hooks/queries/useTodoQuery";
import { useLanguage } from "../../hooks/useTranslation";
import AddButton from "../ui/buttons/AddButton";
import Loading from "../ui/elements/Loading";
import TodoCard from "./TodoCard";
import CreateModal from "./CreateModal";
import DetailModal from "./DetailModal";
import { TodoRequest, Todo, TodoCreateRequest } from "../../types/todo";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Info from "../ui/elements/Info";

interface TodoParentProps {
  salonId: string;
  showToast: (message: string) => void;
}

const Parent = ({ salonId, showToast }: TodoParentProps) => {
  const { t } = useLanguage();
  const { data: todos, isLoading } = useTodosBySalon(salonId);
  
  const createTodoMutation = useCreateTodoMutation();
  const updateTodoMutation = useUpdateTodoMutation();
  const deleteTodoMutation = useDeleteTodoMutation();
  
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
  const [deletingTodos, setDeletingTodos] = useState<Set<string>>(new Set());

  const handleToggleComplete = async (todo: Todo) => {
    if (!todo.id) return;

    try {
      const updatedTodo: TodoRequest = {
        label: todo.label,
        description: todo.description,
        isDone: !todo.isDone,
      };

      await updateTodoMutation.mutateAsync({
        todoId: todo.id,
        todoData: updatedTodo
      });
      showToast(`Todo ${todo.isDone ? t('todo_marked_incomplete') : t('todo_completed')}`);
    } catch (error) {
      showToast(t('failed_update_todo'));
    }
  };

  const handleEditTodo = async (todo: Todo) => {
    setSelectedTodo(todo);
  };

  const handleDeleteTodo = async (todo: Todo) => {
    if (!todo.id) return;

    setDeletingTodos(prev => new Set(prev).add(todo.id!));
    setTimeout(async () => {
      try {
        await deleteTodoMutation.mutateAsync(todo.id!);
        showToast(t('todo_deleted_successfully'));
      } catch (error) {
        showToast(t('failed_delete_todo'));
        setDeletingTodos(prev => {
          const newSet = new Set(prev);
          newSet.delete(todo.id!);
          return newSet;
        });
      }
    }, 300);
  };

  const handleCreateTodo = async (todoData: TodoCreateRequest) => {
    setIsCreating(true);
    try {
      await createTodoMutation.mutateAsync({
        salonId,
        todoData
      });
      showToast(t('todo_created_successfully'));
      setShowCreateModal(false);
    } catch (error) {
      showToast(t('failed_create_todo'));
    } finally {
      setIsCreating(false);
    }
  };

  const handleOpenCreateModal = () => {
    setShowCreateModal(true);
  };

  const handleSaveTodoFromModal = async (todoId: string, todoData: TodoRequest) => {
    try {
      await updateTodoMutation.mutateAsync({
        todoId,
        todoData
      });

      if (selectedTodo && selectedTodo.id === todoId) {
        setSelectedTodo({
          ...selectedTodo,
          ...todoData
        });
      }
      showToast(t('todo_updated_successfully'));
    } catch (error) {
      showToast(t('failed_update_todo_save'));
      throw error;
    }
  };

  return (
    <section className="flex bg-white flex-col flex-1 comp-base gap-[18px]">
      <div className="flex flex-row justify-between items-center">
        <span className="comp-title mb-3">{t("todos")}</span>
        <AddButton 
          onClick={handleOpenCreateModal} 
          text={t("new")} 
          disabled={isCreating}
        />
      </div>
            <div className="flex-1 overflow-y-auto hide-scrollbar">
        {isLoading ? (
          <Loading />
        ) : todos && todos.length > 0 ? (
          <div className="space-y-4">
            <AnimatePresence>
              {todos
                .sort((a, b) => {
                  if (a.isDone === b.isDone) return 0;
                  return a.isDone ? 1 : -1;
                })
                .filter(todo => !deletingTodos.has(todo.id!))
                .map((todo, index) => (
                  <motion.div
                    key={todo.id || index}
                    initial={{ opacity: 1, height: "auto", scale: 1 }}
                    exit={{ 
                      opacity: 0, 
                      height: 0, 
                      scale: 0.9,
                      marginBottom: 0,
                      transition: { duration: 0.3, ease: "easeInOut" }
                    }}
                    layout
                  >
                    <TodoCard
                      todo={todo}
                      onToggleComplete={handleToggleComplete}
                      onEdit={handleEditTodo}
                      onDelete={handleDeleteTodo}
                    />
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        ) : (
          <Info message={t('no_todos_found')} />
        )}
      </div>
      <CreateModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateTodo}
      />
      <DetailModal
        todo={selectedTodo}
        onClose={() => setSelectedTodo(null)}
        onTodoSave={handleSaveTodoFromModal}
        onToggleComplete={handleToggleComplete}
      />
    </section>
  );
};

export default Parent;