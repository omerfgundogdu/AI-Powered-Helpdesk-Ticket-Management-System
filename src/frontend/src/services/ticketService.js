import apiClient from "./apiClient";

export async function getTickets() {
  const response = await apiClient.get("/tickets");
  return response.data;
}

export async function getTicket(ticketId) {
  const response = await apiClient.get(`/tickets/${ticketId}`);
  return response.data;
}

export async function createTicket(payload) {
  const response = await apiClient.post("/tickets", payload);
  return response.data;
}

export async function suggestDepartment(title, description) {
  const response = await apiClient.post("/tickets/suggest-department", {
    title,
    description,
  });
  return response.data;
}

export async function getTicketMessages(ticketId) {
  const response = await apiClient.get(`/tickets/${ticketId}/messages`);
  return response.data;
}

export async function addTicketMessage(ticketId, formData) {
  const response = await apiClient.post(`/tickets/${ticketId}/messages`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
}

export async function takeTicketOwnership(ticketId) {
  const response = await apiClient.post(`/tickets/${ticketId}/take-ownership`);
  return response.data;
}

export async function assignTicket(ticketId, agentId) {
  const response = await apiClient.post(`/tickets/${ticketId}/assign`, {
    agentId,
  });
  return response.data;
}

export async function transferTicket(ticketId, departmentId) {
  const response = await apiClient.post(`/tickets/${ticketId}/transfer`, {
    departmentId,
  });
  return response.data;
}

export async function escalateTicket(ticketId, reason) {
  const response = await apiClient.post(`/tickets/${ticketId}/escalate`, {
    reason,
  });
  return response.data;
}

export async function updateTicketStatus(ticketId, status) {
  const response = await apiClient.patch(`/tickets/${ticketId}/status`, {
    status,
  });
  return response.data;
}
