import React, { createContext, useState, useEffect } from "react";
import { loginUser, getCurrentUser } from "../api/api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  //переменная для авторизации
  const [auth, setAuth] = useState({
    user: null,
    access: null,
    refresh: null,
  });

  const [loading, setLoading] = useState(true);

  // Загружаем токены и юзера из localStorage, затем обновляем из API
  useEffect(() => {
    async function loadAuth() {
      const savedUser = localStorage.getItem("user");
      const savedAccess = localStorage.getItem("access");
      const savedRefresh = localStorage.getItem("refresh");

      if (savedAccess) {
        // Восстанавливаем токены
        setAuth(prev => ({
          ...prev,
          access: savedAccess,
          refresh: savedRefresh,
        }));

        // Если есть сохраненный пользователь, используем его временно
        if (savedUser) {
          try {
            const userData = JSON.parse(savedUser);
            setAuth(prev => ({
              ...prev,
              user: userData,
            }));
          } catch {
            localStorage.removeItem("user");
          }
        }

        // Обновляем данные пользователя из API
        try {
          const userData = await getCurrentUser();
          setAuth(prev => ({
            ...prev,
            user: userData,
          }));
        } catch (err) {
          console.error("Не подгрузил юзера:(", err);
          // Если не удалось загрузить пользователя, очищаем auth
          if (!savedUser) {
            setAuth({ user: null, access: null, refresh: null });
            localStorage.clear();
          }
        }
      }
      setLoading(false);
    }
    loadAuth();
  }, []);

  // Сохраняем изменения в localStorage
  useEffect(() => {
    if (auth.access) localStorage.setItem("access", auth.access);
    else localStorage.removeItem("access");

    if (auth.refresh) localStorage.setItem("refresh", auth.refresh);
    else localStorage.removeItem("refresh");

    if (auth.user) localStorage.setItem("user", JSON.stringify(auth.user));
    else localStorage.removeItem("user");
  }, [auth]);

  // Функция логина
  async function login(username, password) {
  const tokens = await loginUser(username, password);

  //сохраняем токены
  localStorage.setItem("access", tokens.access);
  localStorage.setItem("refresh", tokens.refresh);

  setAuth(prev => ({
    ...prev,
    access: tokens.access,
    refresh: tokens.refresh,
  }));

  //берем пользователя
  const userData = await getCurrentUser();

  setAuth(prev => ({
    ...prev,
    user: userData,
  }));

  return tokens;
}

  // Выход
  function logout() {
    setAuth({ user: null, access: null, refresh: null });
    localStorage.clear();
  }

  // для обновления данных пользователя
  async function refreshUser() {
    try {
      const userData = await getCurrentUser();
      setAuth(prev => ({ ...prev, user: userData }));
      return userData;
    } catch (err) {
      console.error("Failed to refresh user:", err);
      throw err;
    }
  }

  const value = { auth, login, logout, loading, refreshUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
