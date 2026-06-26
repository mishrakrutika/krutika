import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getUserData, saveUserData, clearUserData } from "@/utils/storage";
import axios from "axios";

type UserType = {
  _id: string;
  name: string;
  email: string;
};

type AuthContextType = {
  isAuthenticated: boolean;
  user: UserType | null;
  Signup: (fullName: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);

  useEffect(() => {
    (async () => {
      const data = await getUserData();
      if (data._id && data.name && data.email) {
        setUser({ _id: data._id, name: data.name, email: data.email });
        setIsAuthenticated(true);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await axios.post("https://myntra-clone-xj36.onrender.com/user/login", {
      email,
      password,
    });

    const data = res.data?.user;
    if (!data || !data.fullName) {
      throw new Error(res.data?.message || "Login failed");
    }

    await saveUserData(data._id, data.fullName, data.email);
    setUser({ _id: data._id, name: data.fullName, email: data.email });
    setIsAuthenticated(true);
  };

  const Signup = async (fullName: string, email: string, password: string) => {
    const res = await axios.post("https://myntra-clone-xj36.onrender.com/user/signup", {
      fullName,
      email,
      password,
    });

    const data = res.data?.user;
    if (!data || !data.fullName) {
      throw new Error(res.data?.message || "Signup failed");
    }

    await saveUserData(data._id, data.fullName, data.email);
    setUser({ _id: data._id, name: data.fullName, email: data.email });
    setIsAuthenticated(true);
  };
  const logout = async () => {
    await clearUserData();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, Signup, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
