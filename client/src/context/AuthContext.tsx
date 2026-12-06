import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import api from "../api/axios";

export type UserRole = "CUSTOMER" | "WORKER" | "AGENT" | "ADMIN";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status: string;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (
    name: string,
    email: string,
    phone: string,
    password: string,
    role: "CUSTOMER" | "WORKER"
  ) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("fixnow_token");

    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((response) => {
        setUser(response.data.data);
      })
      .catch(() => {
        localStorage.removeItem("fixnow_token");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<User> => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token, user } = response.data.data;

    localStorage.setItem("fixnow_token", token);
    setUser(user);

    return user;
  };

  const register = async (
    name: string,
    email: string,
    phone: string,
    password: string,
    role: "CUSTOMER" | "WORKER"
  ): Promise<User> => {
    const response = await api.post("/auth/register", {
      name,
      email,
      phone,
      password,
      role,
    });

    const { token, user } = response.data.data;

    localStorage.setItem("fixnow_token", token);
    setUser(user);

    return user;
  };

  const logout = () => {
    localStorage.removeItem("fixnow_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};