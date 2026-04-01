import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

// Компонент для приватных роутов
function PrivateRoute({ children }) {
  const { auth } = useContext(AuthContext);

  if (!auth.access) return <Navigate to="/login" replace />;

  return children;
}

export default PrivateRoute;
