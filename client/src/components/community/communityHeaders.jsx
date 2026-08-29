import { MapPin, Users } from "lucide-react";

function CommunityHeader({ community, memberCount }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
      <h1 className="text-3xl font-bold text-gray-800">{community.name}</h1>

      <div className="flex items-center gap-6 mt-4 text-gray-600">
        <div className="flex items-center gap-2">
          <MapPin size={18} />
          <span>{community.area}</span>
        </div>

        <div className="flex items-center gap-2">
          <Users size={18} />
          <span>{memberCount} Members</span>
        </div>
      </div>

      {community.description && (
        <p className="mt-4 text-gray-700">{community.description}</p>
      )}
    </div>
  );
}

export default CommunityHeader;
