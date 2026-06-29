import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { WorkspaceProvider } from "./contexts/WorkspaceContext";
import AppShell from "./layouts/AppShell";
import CreateTicketPage from "./pages/CreateTicketPage";
import DashboardPage from "./pages/DashboardPage";
import DepartmentOverviewPage from "./pages/DepartmentOverviewPage";
import LoginPage from "./pages/LoginPage";
import NotificationsPage from "./pages/NotificationsPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProfilePage from "./pages/ProfilePage";
import SystemStatisticsPage from "./pages/SystemStatisticsPage";
import TicketDetailPage from "./pages/TicketDetailPage";
import TicketsPage from "./pages/TicketsPage";
import UserManagementPage from "./pages/UserManagementPage";

function WorkspaceRoot() {
  return (
    <WorkspaceProvider>
      <AppShell />
    </WorkspaceProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<Navigate to="/login" replace />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<WorkspaceRoot />}>
            <Route index element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/tickets/:ticketId" element={<TicketDetailPage />} />
            <Route element={<ProtectedRoute roles={["Agent", "Supervisor"]} />}>
              <Route path="/queue" element={<TicketsPage mode="queue" />} />
              <Route path="/assigned" element={<TicketsPage mode="assigned" />} />
            </Route>
            <Route element={<ProtectedRoute roles={["User", "Agent", "Supervisor"]} />}>
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["User"]} />}>
              <Route path="/tickets/new" element={<CreateTicketPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["Admin"]} />}>
              <Route path="/users" element={<UserManagementPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["Admin"]} />}>
              <Route path="/departments" element={<DepartmentOverviewPage />} />
              <Route path="/statistics" element={<SystemStatisticsPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
