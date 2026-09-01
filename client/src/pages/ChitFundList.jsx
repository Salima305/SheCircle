import { useState } from "react";
import useCommunityId from "../hooks/useCommunityId";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import useCommunityRole from "../hooks/useCommunityRole";
import CreateChitFundModal from "../components/chitfund/CreateChitFundModal";

const statusStyle = {
  open: "bg-[#E8A33D] text-white",
  active: "bg-[#1F4B43] text-white",
  completed: "bg-gray-200 text-gray-600",
};

function ChitFundList() {
  const [fundList, setFundList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const communityId = useCommunityId();
  const communityRole = useCommunityRole(communityId);

  const navigate = useNavigate();

  const fetchFundList = async () => {
    try {
      setIsLoading(true);
      const res = await api.get(`/chitfund/${communityId}/cycles`, {
        params: {
          page,
          limit,
          search,
          status,
        },
      });

      setFundList(res.data.data.funds);
      setPagination(res.data.data.pagination);
    } catch (error) {
      console.error("Failed to fetch chit funds:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardClick = (cycleId) => {
    navigate(`/community/${communityId}/chitfund/${cycleId}`);
  };

  useEffect(() => {
    fetchFundList();
  }, [communityId, page, search, status]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1);
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1A2421]">Chit Funds</h1>

        <p className="text-gray-500 mt-2">
          Join a chit fund or check what's happening in yours.
        </p>
      </div>
      {!isLoading && communityRole === "admin" && (
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-[#1F4B43] hover:bg-green-800 text-white px-5 py-2 mb-4 rounded-lg shadow transition-colors"
        >
          Create Fund
        </button>
      )}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setStatus("all");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              status === "all"
                ? "bg-[#1F4B43] text-white"
                : "text-[#1A2421] hover:bg-[#F3F6F1]"
            }`}
          >
            All
          </button>

          <button
            type="button"
            onClick={() => {
              setStatus("open");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              status === "open"
                ? "bg-[#1F4B43] text-white"
                : "text-[#1A2421] hover:bg-[#F3F6F1]"
            }`}
          >
            Open
          </button>

          <button
            type="button"
            onClick={() => {
              setStatus("active");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              status === "active"
                ? "bg-[#1F4B43] text-white"
                : "text-[#1A2421] hover:bg-[#F3F6F1]"
            }`}
          >
            Active
          </button>

          <button
            type="button"
            onClick={() => {
              setStatus("completed");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              status === "completed"
                ? "bg-[#1F4B43] text-white"
                : "text-[#1A2421] hover:bg-[#F3F6F1]"
            }`}
          >
            Completed
          </button>
        </div>

        <input
          type="text"
          placeholder="Search funds..."
          value={search}
          onChange={handleSearchChange}
          className="w-full md:w-64 border border-gray-300 rounded-lg px-4 py-2 text-sm text-[#1A2421] focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
        />
      </div>
      {isLoading ? (
        <p className="text-gray-500 text-center py-10">
          Loading chit fund lists...
        </p>
      ) : fundList.length === 0 ? (
        <p className="text-gray-500 text-center py-10">
          No chit funds yet in this community.
        </p>
      ) : (
        <div className="space-y-3">
          {fundList.map((fund) => (
            <div
              key={fund.cycleId}
              className="bg-white border border-gray-200 rounded-2xl p-5
                 hover:border-[#1F4B43] hover:shadow-sm
                 transition-all"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <p className="text-lg font-semibold text-[#1A2421]">
                      {fund.name}
                    </p>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                        statusStyle[fund.status] || "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {fund.status}
                    </span>
                  </div>

                  <p className="text-xl font-bold text-[#1F4B43] mt-2">
                    ₹{fund.monthlyAmount}
                    <span className="text-sm font-normal text-gray-500">
                      / month
                    </span>
                  </p>

                  <div className="flex items-center gap-5 mt-3 text-sm text-gray-500">
                    <span>
                      Round{" "}
                      <strong className="text-gray-700">
                        {fund.currentMonthIndex}
                      </strong>
                    </span>

                    <span className="text-gray-300">•</span>

                    <span>
                      Up to{" "}
                      <strong className="text-gray-700">
                        {fund.maxMembers}
                      </strong>{" "}
                      members
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleCardClick(fund.cycleId)}
                  className="shrink-0 px-4 py-2 rounded-lg
                     border border-[#1F4B43]
                     text-[#1F4B43]
                     text-sm font-medium
                     hover:bg-[#1F4B43]
                     hover:text-white
                     transition-colors"
                >
                  View Fund →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-center justify-center gap-4 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage((prev) => prev - 1)}
          className="px-4 py-2 rounded-lg border border-gray-300
      text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed
      hover:bg-gray-100"
        >
          Previous
        </button>

        <span className="text-sm text-gray-600">
          Page {pagination?.page || page} of {pagination?.totalPages || 1}
        </span>

        <button
          disabled={page === (pagination?.totalPages || 1)}
          onClick={() => setPage((prev) => prev + 1)}
          className="px-4 py-2 rounded-lg bg-[#1F4B43] text-white
      disabled:opacity-40 disabled:cursor-not-allowed
      hover:bg-green-800"
        >
          Next
        </button>
      </div>
      {showCreateModal && (
        <CreateChitFundModal
          communityId={communityId}
          onClose={() => setShowCreateModal(false)}
          onCreated={fetchFundList}
        />
      )}
    </div>
  );
}

export default ChitFundList;
