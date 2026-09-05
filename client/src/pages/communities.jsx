import { useState, useEffect } from "react";
import api from "../api/axios";
import { Search, MapPin, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Community() {
  const [area, setArea] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [joinedCommunities, setJoinedCommunities] = useState([]);
  const [areaSuggestions, setAreaSuggestions] = useState([]);

  const navigate = useNavigate();

  const fetchJoinedCommunities = async () => {
    try {
      const res = await api.get("/community/joined");
      setJoinedCommunities(res.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchJoinedCommunities();
  }, []);

  const handleAreaChange = async (e) => {
    const value = e.target.value;

    setArea(value);

    if (!value.trim()) {
      setAreaSuggestions([]);
      return;
    }

    try {
      const res = await api.get(
        `/community/search?search=${encodeURIComponent(value)}`,
      );

      setAreaSuggestions(res.data.data || []);
    } catch (err) {
      console.log(err);
      setAreaSuggestions([]);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!area.trim()) {
      setResults([]);
      return;
    }

    try {
      const res = await api.get(
        `/community/search?search=${encodeURIComponent(area)}`,
      );

      setResults(res.data.data || []);
      setAreaSuggestions([]);
    } catch (err) {
      console.log(err);
    }
  };

  const handleJoinRequest = async (id) => {
    try {
      await api.post("/community/join-request", {
        communityId: id,
      });

      setResults((previous) =>
        previous.map((community) =>
          community._id === id
            ? { ...community, joinStatus: "pending" }
            : community,
        ),
      );

      setAreaSuggestions((previous) =>
        previous.map((community) =>
          community._id === id
            ? { ...community, joinStatus: "pending" }
            : community,
        ),
      );

      setMessage("Join request sent!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to send request.");
    }

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const getJoinStatusLabel = (status) => {
    if (status === "pending") {
      return "Request Sent";
    }

    if (status === "joined") {
      return "Joined";
    }

    return "Request to Join";
  };
  const isJoinActionDisabled = (status) => {
    return status === "pending" || status === "joined";
  };

  return (
    <div className="min-h-screen bg-[#F3F6F1] px-6 py-10">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6">
          <h2 className="text-lg font-semibold text-[#1A2421] mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1F4B43]" />
            My Joined Communities
          </h2>

          <div className="space-y-3">
            {joinedCommunities.length === 0 ? (
              <p className="text-gray-500 text-sm">
                You haven't joined any communities yet.
              </p>
            ) : (
              joinedCommunities.map((community) => (
                <div
                  key={community._id}
                  className="flex items-center justify-between border border-[#C9D6CD] rounded-xl p-4"
                >
                  <div>
                    <p className="font-medium text-[#1A2421]">
                      {community.name}
                    </p>

                    <p className="text-xs text-[#1A2421]/60 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {community.area}
                    </p>
                  </div>

                  <button
                    onClick={() => navigate(`/community/${community._id}`)}
                    className="bg-[#1F4B43] text-white px-4 py-2 rounded-lg hover:bg-[#163a34]"
                  >
                    Open
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6">
          <h2 className="text-lg font-semibold text-[#1A2421] mb-4 flex items-center gap-2">
            <Search className="w-5 h-5 text-[#1F4B43]" />
            Discover Communities
          </h2>

          <div className="relative">
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2 mb-4 sm:flex-row"
            >
              <input
                type="text"
                placeholder="Search by community..."
                value={area}
                onChange={handleAreaChange}
                className="flex-1 px-3 py-2 border border-[#C9D6CD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
              />

              <button
                type="submit"
                className="w-full sm:w-auto bg-[#1F4B43] text-white px-4 py-2 rounded-lg hover:bg-[#163a34]"
              >
                Search
              </button>
            </form>
            {areaSuggestions.length > 0 && (
              <div className="absolute left-0 right-[90px] top-[44px] bg-white border border-[#C9D6CD] rounded-lg shadow-lg z-20 overflow-hidden">
                {areaSuggestions.map((community) => (
                  <div
                    key={community._id}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F3F6F1] border-b border-[#C9D6CD] last:border-b-0"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setArea(community.name);
                        setAreaSuggestions([]);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="font-medium text-[#1A2421] truncate">
                        {community.name}
                      </p>

                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-4 h-4 text-[#1F4B43]" />
                        {community.area}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!isJoinActionDisabled(community.joinStatus)) {
                          handleJoinRequest(community._id);
                        }
                      }}
                      disabled={isJoinActionDisabled(community.joinStatus)}
                      className={`shrink-0 min-w-[180px] rounded-xl border px-5 py-2.5 text-sm font-medium transition ${
                        community.joinStatus === "joined"
                          ? "border-green-300 bg-green-50 text-green-600 cursor-default"
                          : community.joinStatus === "pending"
                            ? "border-gray-300 bg-gray-50 text-gray-500 cursor-default"
                            : "border-[#E8A33D] bg-orange-50 text-[#E8A33D] hover:bg-orange-100"
                      }`}
                    >
                      {getJoinStatusLabel(community.joinStatus)}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {message && <p className="text-green-600 text-sm mb-4">{message}</p>}

          <div className="space-y-3">
            {results.length === 0 ? (
              <p className="text-gray-500 text-sm">
                Search for communities by name or area.
              </p>
            ) : (
              results.map((community) => (
                <div
                  key={community._id}
                  className="flex items-center justify-between border border-[#C9D6CD] rounded-xl p-4"
                >
                  <div>
                    <p className="font-medium text-[#1A2421]">
                      {community.name}
                    </p>

                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {community.area}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isJoinActionDisabled(community.joinStatus)) {
                        handleJoinRequest(community._id);
                      }
                    }}
                    disabled={isJoinActionDisabled(community.joinStatus)}
                    className={`shrink-0 rounded-xl border px-4 py-2 text-sm font-medium transition ${
                      community.joinStatus === "joined"
                        ? "border-green-300 bg-green-50 text-green-600 cursor-default"
                        : community.joinStatus === "pending"
                          ? "border-gray-300 bg-gray-50 text-gray-500 cursor-default"
                          : "border-[#E8A33D] bg-orange-50 text-[#E8A33D] hover:bg-orange-100"
                    }`}
                  >
                    {getJoinStatusLabel(community.joinStatus)}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Community;
