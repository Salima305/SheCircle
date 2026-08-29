import { useState, useEffect } from "react";
import api from "../api/axios";

function useCommunityRole(communityId) {
  const [communityRole, setCommunityRole] = useState("");

  const fetchRole = async () => {
    try {
      const res = await api.get(`/community/${communityId}/my-role`);
      setCommunityRole(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    if (!communityId) return;
    fetchRole();
  }, [communityId]);
  return communityRole;
}
export default useCommunityRole;
