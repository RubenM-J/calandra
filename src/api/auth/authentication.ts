import { api } from "../config/apiCall";

export interface LoginData {
  email: string;
  password: string;
}

export const login = (data: LoginData) => {
  return api.post<LoginData>("/users/login", {
    email: data.email,
    password: data.password,
  });
};

export const logout = () => {
  return api.post<void>("/users/logout");
};
