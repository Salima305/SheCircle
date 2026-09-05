import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { Search, User, MessageSquare, Send } from "lucide-react";

function BrowseSkills({ communityId }) {
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCard, setActiveCard] = useState(null);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);

  const fetchPendingRequests = async () => {
    try {
      const res = await api.get("/skills/requests", {
        params: { type: "sent", communityId },
      });

      setPendingRequests(
        res.data.data.filter((request) => request.status === "pending"),
      );
    } catch (error) {
      console.error("Failed to fetch pending requests:", error);
    }
  };

  const fetchSkills = async () => {
    try {
      const res = await api.get("/skills/browse", {
        params: { search, communityId },
      });
      setSkills(res.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };

  useEffect(() => {
    if (!communityId) return;

    if (!search.trim()) {
      setSkills([]);
      return;
    }

    const timer = setTimeout(() => {
      fetchSkills();
    }, 400);

    return () => clearTimeout(timer);
  }, [communityId, search]);

  useEffect(() => {
    if (communityId) {
      fetchPendingRequests();
    }
  }, [communityId]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchSkills();
  };

  const handleRequestHelp = async (memberId, skill) => {
    if (isSending) return;

    if (!message.trim()) {
      toast.error("Please add a short message.");
      return;
    }

    try {
      setIsSending(true);

      await api.post(`/skills/${memberId}/request-help`, {
        skill,
        message,
        communityId,
      });

      toast.success("Help request sent.");
      setActiveCard(null);
      setMessage("");
      await fetchPendingRequests();
    } catch (error) {
      console.error("Failed to send help request:", error);

      toast.error(
        error.response?.data?.message || "This help request could not be sent.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-[#1A2421] mb-6">
        Browse Skills
      </h2>

      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-2 mb-6 sm:flex-row"
      >
        <input
          className="flex-1 border border-[#C9D6CD] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
          type="text"
          placeholder="Search skills e.g. Tailoring"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 bg-[#1F4B43] text-white px-4 py-2 rounded-lg hover:bg-[#163a34] sm:w-auto"
        >
          <Search className="w-4 h-4" />
          Search
        </button>
      </form>

      {skills.length === 0 ? (
        <div className="text-center py-10 text-gray-500">No skills found.</div>
      ) : (
        <div className="space-y-4">
          {skills.map((item, index) => {
            const hasPendingRequest = pendingRequests.some(
              (request) =>
                request.receiverId?._id === item.memberId &&
                request.skill.toLowerCase() === item.skill.toLowerCase(),
            );
            return (
              <div
                key={index}
                className="border border-[#C9D6CD] rounded-xl p-5"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="font-semibold text-[#1A2421]">
                        {item.memberName}
                      </span>
                    </div>
                    <h3 className="font-medium text-[#1F4B43] mt-2">
                      {item.skill}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {item.description}
                    </p>
                  </div>
                  <button
                    disabled={hasPendingRequest}
                    onClick={() => {
                      if (!hasPendingRequest) {
                        setActiveCard(activeCard === index ? null : index);
                      }
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                      hasPendingRequest
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                        : "bg-[#E8A33D] text-white hover:opacity-90"
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    {hasPendingRequest ? "Request Sent" : "Request Help"}
                  </button>
                </div>

                {activeCard === index && !hasPendingRequest && (
                  <div className="mt-4 flex gap-2">
                    <input
                      className="flex-1 border border-[#C9D6CD] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
                      type="text"
                      placeholder="Write a short message..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    <button
                      onClick={() =>
                        handleRequestHelp(item.memberId, item.skill)
                      }
                      disabled={isSending}
                      className="flex items-center gap-2 bg-[#1F4B43] text-white px-4 py-2 rounded-lg hover:bg-[#163a34] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                      {isSending ? "Sending..." : "Send"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BrowseSkills;
