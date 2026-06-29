import { createContext, useContext, useEffect, useState } from "react";
import { registerRequest, loginRequest } from "../services/authService";
import { getApiErrorMessage, setUnauthorizedHandler } from "../services/apiClient";
import { STORAGE_KEY } from "../utils/config";
import { getUserFromToken } from "../utils/jwt";

const AuthContext = createContext(null);

function readStoredToken() {
  return localStorage.getItem(STORAGE_KEY) || "";
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken);
  const [currentUser, setCurrentUser] = useState(() =>
    getUserFromToken(readStoredToken()),
  );
  const [authNotice, setAuthNotice] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  function clearSession(message = "") {
    localStorage.removeItem(STORAGE_KEY);
    setToken("");
    setCurrentUser(null);
    setAuthNotice(message);
  }

  useEffect(() => {
    setUnauthorizedHandler(() =>
      clearSession("Your session expired. Please sign in again."),
    );

    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setCurrentUser(null);
      return;
    }

    const nextUser = getUserFromToken(token);

    if (!nextUser) {
      clearSession("Your session is no longer valid. Please sign in again.");
      return;
    }

    setCurrentUser(nextUser);
  }, [token]);

  function persistSession(nextToken) {
    localStorage.setItem(STORAGE_KEY, nextToken);
    setToken(nextToken);
    setCurrentUser(getUserFromToken(nextToken));
    setAuthNotice("");
  }

  async function login(credentials) {
    setIsAuthenticating(true);

    try {
      const nextToken = await loginRequest(credentials);
      persistSession(nextToken);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(
          error,
          "Login failed. Check your credentials and try again.",
        ),
      };
    } finally {
      setIsAuthenticating(false);
    }
  }

  async function register(payload) {
    setIsAuthenticating(true);

    try {
      const response = await registerRequest(payload);
      return { success: true, data: response };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, "Registration could not be completed."),
      };
    } finally {
      setIsAuthenticating(false);
    }
  }

  function logout(message = "") {
    clearSession(message);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        currentUser,
        authNotice,
        isAuthenticating,
        isAuthenticated: Boolean(token && currentUser),
        login,
        logout,
        register,
        setAuthNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
