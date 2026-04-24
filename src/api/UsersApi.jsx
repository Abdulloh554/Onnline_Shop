import { api } from "./api";

export const getUsers = async () => {
  const response = await api.get("users");
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`users/${id}`);
  return response.data;
};

export const postUser = async (user) => {
  const response = await api.post("users", user);
  return response.data;
};

export const editUser = async (id, user) => {
  const response = await api.patch(`users/${id}`, user);
  return response.data;
};
