import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

function Navbar() {

  const { auth, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  // Функция для выхода
  function handleLogout() {
    logout(); 
    navigate("/"); 
  }

  return (
    <nav className="nav">
      <div className="nav-left">
        <Link to="/" className="logo">MyCoach</Link>
        <Link to="/trainers" className="nav-link">Каталог тренеров</Link>
      </div>
      <div className="nav-right">
        <button 
          className="btn btn-outline btn-small" 
          onClick={toggleTheme}
        >
          {theme === "dark" ? "Светлая" : "Темная"}
        </button>
        {auth.user ? (
          <>
            <Link to="/profile" className="nav-link">Профиль</Link>
            <button className="btn btn-second" onClick={handleLogout}>Выйти</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Войти</Link>
            <Link to="/register" className="btn btn-primary">Регистрация</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
