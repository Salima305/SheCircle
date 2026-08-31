import { useNavigate } from "react-router-dom";
import {
  MessageCircle,
  Video,
  Wallet,
  HandCoins,
  Vote,
  Sparkles,
  UserPlus,
} from "lucide-react";
import FeatureCard from "./featureCard";

function FeaturesGrid({ communityId }) {
  const navigate = useNavigate();
  const features = [
    {
      title: "Voting",
      description: "Create polls and vote with community members.",
      icon: Vote,
      available: true,
      onClick: () => navigate(`/community/${communityId}/voting`),
    },
    {
      title: "Chat",
      description: "Community group conversations.",
      icon: MessageCircle,
      available: true,
      onClick: () => navigate(`/community/${communityId}/chat`),
    },
    {
      title: "Meetings",
      description: "Schedule and manage meetings.",
      icon: Video,
      available: true,
      onClick: () => navigate(`/community/${communityId}/meeting`),
    },
    {
      title: "Skill Exchange",
      description: "Share skills with other members.",
      icon: Sparkles,
      available: true,
      onClick: () => navigate(`/community/${communityId}/skill-exchange`),
    },
    {
      title: "Chit Fund",
      description: "Manage community chit funds.",
      icon: Wallet,
      available: true,
      onClick: () => navigate(`/community/${communityId}/chitfund`),
    },
    {
      title: "Loan Management",
      description: "Track loans within the community.",
      icon: HandCoins,
      available: true,
      onClick: () => navigate(`/community/${communityId}/loans`),
    },
    {
      title: "Join Requests",
      description: "Approve or reject community join requests.",
      icon: UserPlus,
      available: true,
      onClick: () => navigate(`/community/${communityId}/requests`),
    },
  ];
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Community Features
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((feature) => (
          <FeatureCard
            key={feature.title}
            title={feature.title}
            description={feature.description}
            icon={feature.icon}
            available={feature.available}
            onClick={feature.onClick}
          />
        ))}
      </div>
    </div>
  );
}

export default FeaturesGrid;
