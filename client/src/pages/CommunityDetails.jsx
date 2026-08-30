import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import CommunityHeader from "../components/community/communityHeaders";

import MembersSection from "../components/community/membersSection";
import FeaturesGrid from "../components/community/featuresGrid";

function CommunityDetails() {
  const { communityId } = useParams();

  const [community, setCommunity] = useState(null);
  const [members, setMembers] = useState([]);

  const fetchCommunity = async () => {
    try {
      const res = await api.get(`/community/mycommunity/${communityId}`);
      setCommunity(res.data.data);
    } catch (err) {
      console.log(err);
    }
  };
  const fetchMembers = async () => {
    try {
      const res = await api.get(`/community/${communityId}/members`);

      setMembers(res.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCommunity();
    fetchMembers();
  }, []);

  if (!community) {
    return <p>Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <CommunityHeader community={community} memberCount={members.length} />
      <MembersSection members={members} />
      <FeaturesGrid communityId={community._id} />
    </div>
  );
}

export default CommunityDetails;
