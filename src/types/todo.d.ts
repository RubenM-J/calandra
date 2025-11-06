export interface Todo {
  id: string;
  salonId: string;
  label: string;
  description: string;
  isDone: boolean;
  createdDate: string;
}

export interface TodoRequest {
  isDone: boolean;
  label: string;
  description: string;
}

export interface TodoCreateRequest {
  label: string;
  description: string;
}
