import { useLocation } from "react-router-dom";

function useCommunityId() {
  const location = useLocation();
  const parts = location.pathname.split("/");
  const communityId = parts[2];
  return communityId;
}
export default useCommunityId;
