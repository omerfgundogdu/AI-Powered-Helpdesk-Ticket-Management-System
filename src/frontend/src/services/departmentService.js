import apiClient from "./apiClient";

export async function getDepartments() {
  const response = await apiClient.get("/departments");
  return response.data;
}

export async function createDepartment(name) {
  const response = await apiClient.post("/departments", { name });
  return response.data;
}

export async function updateDepartment(departmentId, name) {
  const response = await apiClient.put(`/departments/${departmentId}`, { name });
  return response.data;
}

export async function deleteDepartment(departmentId) {
  const response = await apiClient.delete(`/departments/${departmentId}`);
  return response.data;
}
