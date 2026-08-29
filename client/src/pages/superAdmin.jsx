import { useState, useEffect } from "react";
import api from "../api/axios";
import { BarChart3, Users, Building2 } from "lucide-react";
import { toast } from "react-toastify";
function SuperAdmin() {
  const [stats, setStats] = useState(null);
  const [communities, setCommunities] = useState([]);
  const [skills, setSkills] = useState([]);
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState("");

  const fetchSkills = async () => {
    try {
      const res = await api.get("/skills/skillList");
      setSkills(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    api.get("/superadmin/stats").then((res) => setStats(res.data.data));
    api
      .get("/superadmin/communities")
      .then((res) => setCommunities(res.data.data));
    fetchSkills();
  }, []);

  const handleAddSkill = async () => {
    if (skillName.trim() === "") {
      toast.error("Please enter a skill name.");
      return;
    }
    try {
      await api.post("/skills/skillList", {
        name: skillName,
        category: skillCategory,
      });
      toast.success("Skill added!");
      setSkillName("");
      setSkillCategory("");
      fetchSkills();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add skill.");
    }
  };
  return (
    <div className="min-h-screen bg-[#F3F6F1] px-6 py-10">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#C9D6CD] p-5 text-center">
            <Building2 className="w-5 h-5 text-[#1F4B43] mx-auto mb-2" />
            <p className="text-2xl font-semibold text-[#1A2421]">
              {stats?.totalCommunities}
            </p>
            <p className="text-xs text-[#1A2421]/60">Communities</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#C9D6CD] p-5 text-center">
            <Users className="w-5 h-5 text-[#1F4B43] mx-auto mb-2" />
            <p className="text-2xl font-semibold text-[#1A2421]">
              {stats?.totalUsers}
            </p>
            <p className="text-xs text-[#1A2421]/60">Users</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#C9D6CD] p-5 text-center">
            <BarChart3 className="w-5 h-5 text-[#1F4B43] mx-auto mb-2" />
            <p className="text-2xl font-semibold text-[#1A2421]">
              {stats?.totalActiveChitCycles}
            </p>
            <p className="text-xs text-[#1A2421]/60">Active Chit Cycles</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6">
          <h2 className="text-lg font-semibold text-[#1A2421] mb-4">
            All Communities
          </h2>
          <div className="space-y-2">
            {communities.map((c) => (
              <div
                key={c._id}
                className="border border-[#C9D6CD] rounded-lg px-4 py-3"
              >
                <p className="font-medium text-[#1A2421] text-sm">{c.name}</p>
                <p className="text-xs text-[#1A2421]/60">{c.area}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border p-6 mb-6">
          <h2 className="text-2xl font-bold text-[#1A2421] mb-6">
            Manage Skills
          </h2>

          <div className="flex flex-col gap-5 mb-6">
            <div>
              <label className="block text-base font-medium text-[#1A2421] mb-2">
                Skill name
              </label>

              <input
                type="text"
                placeholder="e.g. Tailoring"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-[#1A2421] mb-2">
                Category (optional)
              </label>

              <input
                type="text"
                placeholder="e.g. Fashion, Design, Handmade"
                value={skillCategory}
                onChange={(e) => setSkillCategory(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
              />
            </div>

            <button
              onClick={handleAddSkill}
              className="w-full bg-[#1F4B43] hover:bg-green-800 text-white py-3 rounded-lg font-medium transition"
            >
              + Add Skill
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill._id}
                className="bg-[#F3F6F1] text-[#1A2421] px-3 py-1 rounded-full text-sm"
              >
                {skill.name}
                {skill.category && ` (${skill.category})`}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SuperAdmin;
