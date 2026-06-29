import apiClient from "./apiClient";

export async function getUsers() {
  const response = await apiClient.get("/user");
  return response.data;
}

export async function getSupervisorDepartmentTeam() {
  const response = await apiClient.get("/supervisor/department-team");
  return response.data;
}

export async function createUser(payload) {
  const response = await apiClient.post("/users", payload);
  return response.data;
}

export async function updateUser(userId, payload) {
  const response = await apiClient.put(`/users/${userId}`, payload);
  return response.data;
}

export async function deleteUser(userId) {
  const response = await apiClient.delete(`/users/${userId}`);
  return response.data;
}

export async function updateUserRole(userId, role) {
  const response = await apiClient.put(`/user/${userId}/role`, { role });
  return response.data;
}

export async function updateUserDepartment(userId, departmentId) {
  const response = await apiClient.put(`/user/${userId}/department`, {
    departmentId,
  });
  return response.data;
}
