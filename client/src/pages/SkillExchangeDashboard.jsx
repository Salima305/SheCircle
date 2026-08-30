import { useParams } from "react-router-dom";
import AddSkillForm from "../components/SkillExchange/AddSkillForm";
import BrowseSkills from "../components/SkillExchange/BrowseSkills";
import SentRequests from "../components/SkillExchange/SentRequests";
import ReceivedRequests from "../components/SkillExchange/ReceivedRequests";
import { useState } from "react";

function SkillExchangeDashboard() {
  const { communityId } = useParams();
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  return (
    <div className="min-h-screen bg-[#F3F6F1] px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-[#1A2421]">Skill Exchange</h1>
          <p className="text-[#1A2421]/60 mt-2">
            Offer your skills, or ask a member for help.
          </p>
        </div>
        <AddSkillForm onSuccess={() => setRefreshTrigger((t) => t + 1)} />
        <BrowseSkills communityId={communityId} />
        <ReceivedRequests
          communityId={communityId}
          onUpdate={() => setRefreshTrigger((t) => t + 1)}
        />
        <SentRequests
          communityId={communityId}
          refreshTrigger={refreshTrigger}
        />
      </div>
    </div>
  );
}

export default SkillExchangeDashboard;
