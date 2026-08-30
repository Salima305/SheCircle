import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api/axios";

const moduleLabels = {
  voting: "Voting",

  chat: "Chats",
  meeting: "Meetings",
  chitfund: "Chit Fund",
  loans: "Loan Management",
  "skill-exchange": "Skill Exchange",
};

function useBreadcrumbs() {
  const location = useLocation();

  const parts = location.pathname.split("/").filter(Boolean);

  if (location.pathname === "/login" || location.pathname === "/register") {
    return [];
  }

  const communityId = parts[1];
  const module = parts[2];
  const resourceId = parts[3];

  const [communityName, setCommunityName] = useState("");
  const [resourceName, setResourceName] = useState("");

  useEffect(() => {
    const fetchCommunityName = async () => {
      try {
        if (!communityId) return;

        const res = await api.get(`/community/mycommunity/${communityId}`);

        setCommunityName(res.data.data.name);
      } catch (error) {
        console.log("Breadcrumb community error:", error);
      }
    };

    fetchCommunityName();
  }, [communityId]);

  useEffect(() => {
    const fetchResourceName = async () => {
      try {
        setResourceName("");

        if (!module || !resourceId) return;

        if (module === "chitfund") {
          const res = await api.get(`/chitfund/${resourceId}/status`);

          setResourceName(res.data.data.name);
        }
      } catch (error) {
        console.log("Breadcrumb resource error:", error);
      }
    };

    fetchResourceName();
  }, [module, resourceId]);

  if (location.pathname === "/profile") {
    return [{ label: "Profile" }];
  }

  if (location.pathname === "/my-communities") {
    return [{ label: "My Communities" }];
  }

  if (location.pathname === "/superadmin") {
    return [{ label: "Admin Panel" }];
  }

  const breadcrumbs = [
    {
      label: "Communities",
      path: "/communities",
    },
  ];

  if (communityId) {
    breadcrumbs.push({
      label: communityName || "Community",
      path: `/community/${communityId}`,
    });
  }

  if (module && moduleLabels[module]) {
    breadcrumbs.push({
      label: moduleLabels[module],
      path: `/community/${communityId}/${module}`,
    });
  }

  if (resourceName) {
    breadcrumbs.push({
      label: resourceName,
    });
  }

  return breadcrumbs;
}

export default useBreadcrumbs;
