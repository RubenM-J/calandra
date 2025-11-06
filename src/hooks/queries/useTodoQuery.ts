import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  getTodosBySalonId, 
  getTodoById,
  createTodoItemForSalon,
  updateTodoById,
  deleteTodoById
} from "../../api/todo/todo";
import { TodoRequest, TodoCreateRequest } from "../../types/todo";

export const useTodosBySalon = (salonId: string | undefined) => {
  return useQuery({
    queryKey: ["todos", salonId],
    queryFn: () =>
      salonId ? getTodosBySalonId(salonId) : Promise.resolve([]),
    enabled: !!salonId,
  });
};

export const useTodoById = (todoId: string | undefined) => {
  return useQuery({
    queryKey: ["todo", todoId],
    queryFn: () =>
      todoId ? getTodoById(todoId) : Promise.resolve(null),
    enabled: !!todoId,
  });
};

export function useCreateTodoMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ salonId, todoData }: { salonId: string; todoData: TodoCreateRequest }) => {
      return await createTodoItemForSalon(salonId, todoData);
    },
    onSuccess: (_, { salonId }) => {
      queryClient.invalidateQueries({ queryKey: ["todos", salonId] });
    },
  });
}

export function useUpdateTodoMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ todoId, todoData }: { todoId: string; todoData: TodoRequest }) => {
      return await updateTodoById(todoId, todoData);
    },
    onSuccess: (_, { todoId }) => {
      queryClient.invalidateQueries({ queryKey: ["todo", todoId] });
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
}

export function useDeleteTodoMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (todoId: string) => {
      return await deleteTodoById(todoId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
}