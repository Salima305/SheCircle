import { useState } from "react";
import api from "../../api/axios";
import { toast } from "react-toastify";
import { Sparkles } from "lucide-react";
import { useEffect } from "react";

function AddSkillForm({ onSuccess }) {
  const [skillList, setSkillList] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [description, setDescription] = useState("");
  const [mySkills, setMySkills] = useState([]);

  useEffect(() => {
    api.get("/skills/skillList").then((res) => setSkillList(res.data.data));
  }, []);

  const toggleSkill = (skillName) => {
    if (selectedSkills.includes(skillName)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skillName));
    } else {
      setSelectedSkills([...selectedSkills, skillName]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedSkills.length === 0) {
      toast.error("Please select at least one skill.");
      return;
    }

    try {
      await Promise.all(
        selectedSkills.map((skill) =>
          api.post("/skills/add", { skill, description }),
        ),
      );
      toast.success("Skill added successfully.");
      setSelectedSkills([]);
      setDescription("");

      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add skills.");
    }
  };

  const fetchMySkills = async () => {
    try {
      const res = await api.get("/auth/profile");
      setMySkills(res.data.data.skills);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchMySkills();
  }, []);

  const handleRemoveSkill = async (skillName) => {
    try {
      await api.delete(`/skills/${skillName}`);
      toast.success("Skill removed.");
      fetchMySkills();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove skill.");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6">
      <div className="flex mt-4">
        <Sparkles className="w-6 h-6 text-[#1F4B43]" />
        <h2 className="text-xl font-semibold text-[#1A2421] mb-6">
          Offer a Skill
        </h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#1A2421] mb-2">
            Select a skill
          </label>

          <select
            className="w-full border border-[#C9D6CD] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
            value={selectedSkills[0] || ""}
            onChange={(e) => {
              if (e.target.value) {
                setSelectedSkills([e.target.value]);
              } else {
                setSelectedSkills([]);
              }
            }}
          >
            <option value="">Choose a skill...</option>

            {skillList.map((skill) => (
              <option key={skill._id} value={skill.name}>
                {skill.name}
              </option>
            ))}
          </select>
        </div>
        <textarea
          className="w-full border border-[#C9D6CD] rounded-lg px-4 py-3 h-24 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
          placeholder="Describe what you can help with..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="w-full">
          <button
            type="submit"
            className="w-full bg-[#1F4B43] text-white px-8 py-3 mb-2 rounded-lg font-medium hover:bg-[#163a34] transition"
          >
            Add Skills
          </button>
        </div>
      </form>
      <div className="flex flex-wrap gap-2 mb-4">
        {mySkills.map((s) => (
          <span
            key={s.skill}
            className="bg-[#F3F6F1] px-3 py-1 rounded-full text-sm flex items-center gap-2"
          >
            {s.skill}
            <button
              onClick={() => handleRemoveSkill(s.skill)}
              className="text-red-500 font-bold"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

export default AddSkillForm;
