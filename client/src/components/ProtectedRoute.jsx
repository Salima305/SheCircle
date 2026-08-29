import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, role } = useSelector((state) => state.auth);

  if (!isAuthenticated) return <Navigate to="/login" />;
  if (adminOnly && role !== "admin" && role !== "superadmin")
    return <Navigate to="/profile" />;

  return children;
}

export default ProtectedRoute;
