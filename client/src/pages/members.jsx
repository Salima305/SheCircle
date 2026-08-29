import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import api from "../api/axios";
import { Search, Trash2, User } from "lucide-react";

function Members() {
  const { role } = useSelector((state) => state.auth);
  const [members, setMembers] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const fetchMembers = async () => {
    const res = await api.get("/members");
    setMembers(res.data.data);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return fetchMembers();
    const res = await api.get(`/members/search?q=${query}`);
    setMembers(res.data.data);
  };

  const handleRemove = async (id) => {
    try {
      await api.delete(`/members/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Can't remove admin");
      setTimeout(() => {
        setError("");
      }, 2000);
    }
    fetchMembers();
  };

  return (
    <div className="min-h-screen bg-[#F3F6F1] px-6 py-10">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-[#C9D6CD] p-6">
        <h2 className="text-lg font-semibold text-[#1A2421] mb-4">
          Community Members
        </h2>
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}
        <form onSubmit={handleSearch} className="flex gap-2 mb-4">
          <input
            placeholder="Search by name, skill, occupation"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-[#C9D6CD] text-sm"
          />
          <button
            type="submit"
            className="bg-[#1F4B43] text-white px-4 py-2 rounded-lg text-sm"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        <div className="space-y-2">
          {members.map((m) => (
            <div
              key={m._id}
              className="flex items-center justify-between border border-[#C9D6CD] rounded-lg px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-[#1F4B43]/60" />
                <div>
                  <p className="font-medium text-[#1A2421] text-sm">{m.name}</p>
                  <p className="text-xs text-[#1A2421]/60">
                    {m.occupation || m.role}
                  </p>
                </div>
              </div>
              {role === "admin" && (
                <button
                  onClick={() => handleRemove(m._id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Members;
