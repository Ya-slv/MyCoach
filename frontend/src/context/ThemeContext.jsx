
import React, { createContext, useState, useEffect } from "react";

export const ThemeContext = createContext();


export function ThemeProvider({ children }) {
  
  const [theme, setTheme] = useState("light");

  // есть ли сохраненная тема в localStorage
  useEffect(() => {
  
    const savedTheme = localStorage.getItem("theme");
    
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme("light")
    }
  }, []);

  // Когда тема меняется, сохраняем её в localStorage и добавляем класс к body
  useEffect(() => {
    localStorage.setItem("theme", theme);
    
    if (theme === "dark") {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }
  }, [theme]);

  function toggleTheme() {
    setTheme(prevTheme => prevTheme === "light" ? "dark" : "light");
  }

  // Значение, которое будет доступно всем дочерним компонентам
  const value = {
    theme,    
    toggleTheme,
    isDark: theme === "dark" 
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}





