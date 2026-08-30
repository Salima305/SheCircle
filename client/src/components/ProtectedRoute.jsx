import { useSelector } from "react-redux";
import { Navigate, useParams } from "react-router-dom";
import useCommunityRole from "../hooks/useCommunityRole";

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { communityId } = useParams();

  const communityRole = useCommunityRole(communityId);

  if (!isAuthenticated) return <Navigate to="/login" />;

  if (adminOnly) {
    if (!communityRole) return null;

    if (communityRole !== "admin") {
      return <Navigate to="/profile" />;
    }
  }

  return children;
}

export default ProtectedRoute;
