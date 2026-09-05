import { useSelector } from "react-redux";
import { NavLink, useLocation, Link } from "react-router-dom";
import {
  User,
  Users2,
  ShieldCheck,
  Vote,
  MessageCircle,
  Video,
  Sparkles,
  Wallet,
  HandCoins,
  UserPlus,
  ArrowLeft,
} from "lucide-react";
import useCommunityId from "../hooks/useCommunityId";
import useCommunityRole from "../hooks/useCommunityRole";

const navItem = (to, icon, label, enabled = true) => ({
  to,
  icon,
  label,
  enabled,
});

function Sidebar() {
  const communityId = useCommunityId();
  const communityRole = useCommunityRole(communityId);
  const location = useLocation();
  const { role } = useSelector((state) => state.auth);

  const isCommunitiesActive =
    location.pathname.startsWith("/communities") ||
    location.pathname.startsWith("/community/");

  const items = [
    navItem("/communities", Users2, "Communities"),
    navItem("/profile", User, "Profile"),
    navItem("/my-communities", Users2, "My Communities"),

    ...(role === "superadmin"
      ? [navItem("/superadmin", ShieldCheck, "Admin Panel")]
      : []),
  ];

  const communityItems = [
    navItem(`/community/${communityId}/voting`, Vote, "Voting"),
    navItem(`/community/${communityId}/chat`, MessageCircle, "Chats"),
    navItem(`/community/${communityId}/meeting`, Video, "Meetings"),
    navItem(
      `/community/${communityId}/skill-exchange`,
      Sparkles,
      "Skill Exchange",
    ),
    navItem(`/community/${communityId}/chitfund`, Wallet, "Chit Fund"),
    navItem(`/community/${communityId}/loans`, HandCoins, "Loan Management"),
    ...(communityRole === "admin"
      ? [
          navItem(
            `/community/${communityId}/requests`,
            UserPlus,
            "Join Requests",
          ),
        ]
      : []),
  ];

  const displayItems = communityId ? communityItems : items;

  return (
    <aside className="w-14 shrink-0 md:w-56 h-screen sticky top-0 overflow-y-auto bg-white border-r border-[#C9D6CD] px-2 md:px-3 py-6">
      {communityId && (
        <Link
          to="/communities"
          className="flex items-center justify-center md:justify-start gap-2 px-3 py-2 mb-3 text-sm text-[#1A2421]/60 hover:text-[#1F4B43] border-b border-[#C9D6CD] pb-3"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">Communities</span>
        </Link>
      )}
      <nav className="space-y-1">
        {displayItems.map(({ to, icon: Icon, label, enabled }) =>
          enabled ? (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => {
                const active =
                  to === "/communities" ? isCommunitiesActive : isActive;
                return `flex items-center justify-center md:justify-start gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-[#1F4B43] text-white"
                    : "text-[#1A2421] hover:bg-[#F3F6F1]"
                }`;
              }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{label}</span>
            </NavLink>
          ) : (
            <div
              key={to}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#1A2421]/40 cursor-not-allowed"
            >
              <Icon className="w-4 h-4" />
              {label}
              <span className="ml-auto text-[10px] bg-[#F3F6F1] px-1.5 py-0.5 rounded">
                soon
              </span>
            </div>
          ),
        )}
      </nav>
    </aside>
  );
}

export default Sidebar;
