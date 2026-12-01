
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

const API = "http://127.0.0.1:8000/api";

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [user, setUser] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        return;
      }

      try {
        const response = await axios.get(`${API}/auth/me`);

        if (!cancelled) {
          setUser(response.data);
        }

      } catch (error) {
        if (cancelled) return;

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        } else {
          console.error("Failed to fetch user:", error);
        }
      }
    };

    fetchUser();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = async (email, password) => {
    const formData = new URLSearchParams();

    formData.append("username", email);
    formData.append("password", password);

    const response = await axios.post(
      `${API}/auth/login`,
      formData
    );

    localStorage.setItem("token", response.data.access_token);
    setToken(response.data.access_token);

    return response.data;
  };

  const register = async (email, password) => {
    const response = await axios.post(
      `${API}/auth/register`,
      { email, password }
    );

    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, user, setUser, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
