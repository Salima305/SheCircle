import { useState } from "react";
import api from "../api/axios";
import { PlusCircle } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function MyCommunities() {
  const [form, setForm] = useState({
    name: "",
    area: "",
    description: "",
  });
  const [communities, setCommunities] = useState([]);

  const navigate = useNavigate();
  const fetchMyCommunities = async () => {
    try {
      const res = await api.get("/community/my-communities");

      setCommunities(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMyCommunities();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/community/create", form);

      const createdCommunity = {
        _id: res.data.data.communityId,
        name: res.data.data.name,
        area: res.data.data.area,
        description: form.description,
      };

      setCommunities((prev) => [
        createdCommunity,
        ...prev.filter((community) => community._id !== createdCommunity._id),
      ]);

      toast.success("Community created successfully!");

      setForm({
        name: "",
        area: "",
        description: "",
      });

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6F1] px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">My Communities</h1>

        <div className="bg-white rounded-2xl p-6 border">
          <h2 className="flex items-center gap-2 mb-4">
            <PlusCircle size={20} />
            Create Community
          </h2>

          <form onSubmit={handleCreate} className="space-y-3">
            <input
              placeholder="Community name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-[#C9D6CD] text-sm"
            />
            <input
              placeholder="Area"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-[#C9D6CD] text-sm"
            />
            <textarea
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#C9D6CD] text-sm"
            />
            <button
              type="submit"
              className="bg-[#1F4B43] text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              Create
            </button>
          </form>
          <h2 className="text-xl font-semibold mt-8 mb-4">My Communities</h2>

          <div className="space-y-4">
            {communities.map((community) => (
              <div
                key={community._id}
                className="bg-white border rounded-xl p-4"
              >
                <h3 className="font-semibold">{community.name}</h3>
                <p>{community.area}</p>
                <p className="text-sm text-gray-500">{community.description}</p>

                <button
                  onClick={() => navigate(`/community/${community._id}/chat`)}
                  className="mt-3 bg-[#1F4B43] text-white px-4 py-2 rounded-lg"
                >
                  Manage
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyCommunities;
