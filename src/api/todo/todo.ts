import apiClient from "../config/apiClient";
import { ApiError } from "../config/apiError";
import { Todo, TodoCreateRequest, TodoRequest } from "../../types/todo";

export async function createTodoItemForSalon(
  salonId: string,
  body: TodoCreateRequest,
  signal?: AbortSignal
): Promise<boolean> {
  try {
    const { data } = await apiClient.post<boolean>(`/todo-items/for-salon/${salonId}`, body, {
      signal
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function getTodosBySalonId(
  salonId: string,
  signal?: AbortSignal
): Promise<Todo[]> {
  try {
    const { data } = await apiClient.get<Todo[]>(`/todo-items/by-salon/${salonId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function getTodoById(
  todoId: string,
  signal?: AbortSignal
): Promise<TodoRequest> {
  try {
    const { data } = await apiClient.get<TodoRequest>(`/todo-items/${todoId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function updateTodoById(
  todoId: string,
  body: TodoRequest,
  signal?: AbortSignal
): Promise<boolean> {
  try {
    const { data } = await apiClient.put<boolean>(`/todo-items/${todoId}`, body, {
      signal
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function deleteTodoById(
  todoId: string,
  signal?: AbortSignal
): Promise<boolean> {
  try {
    const { data } = await apiClient.delete<boolean>(`/todo-items/${todoId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}