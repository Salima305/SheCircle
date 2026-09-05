import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import api from "../api/axios";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

function getPercentage(votes, total) {
  if (total === 0) return 0;
  const percentage = (votes / total) * 100;
  return percentage;
}

function isPollRunning(poll) {
  if (!poll.expiresAt) return true;
  return new Date() < poll.expiresAt;
}

function Voting() {
  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [pagination, setPagination] = useState(null);
  const [polls, setPolls] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [role, setRole] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [activeTab, setActiveTab] = useState("running");
  const [search, setSearch] = useState("");
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const { communityId } = useParams();
  const { userId } = useSelector((state) => state.auth);

  const fetchRole = async () => {
    try {
      const res = await api.get(`/community/${communityId}/my-role`);
      setRole(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchRole();
  }, [communityId]);

  const fetchPolls = async () => {
    try {
      const res = await api.get(`/communities/${communityId}/polls`, {
        params: { page, limit, search, status: activeTab },
      });
      setPolls(res.data.data || []);
      setPagination(res.data.pagination || null);

      setIsLoading(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load polls");

      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchPolls();
  }, [communityId, page, search, activeTab]);
  if (isLoading) {
    return <p>Loading polls...</p>;
  }
  const handleVote = async (pollId) => {
    try {
      await api.post(`/polls/${pollId}/vote`, {
        optionIndex: selectedOptionIndex,
      });
      fetchPolls();
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };
  const addOption = () => {
    setOptions([...options, ""]);
  };

  const handleCreatePoll = async () => {
    if (isCreatingPoll) return;

    if (question.trim() === "") {
      toast.error("Please enter a question.");
      return;
    }

    if (options.some((opt) => opt.trim() === "")) {
      toast.error("Please fill in all options.");
      return;
    }

    if (!expiresAt) {
      toast.error("Please select an end date for the poll.");
      return;
    }

    const expiryDate = new Date(`${expiresAt}T23:59:59.999`);

    if (expiryDate <= new Date()) {
      toast.error("Please select a future end date.");
      return;
    }

    try {
      setIsCreatingPoll(true);

      await api.post(`/communities/${communityId}/polls`, {
        question: question.trim(),
        options: options.map((option) => option.trim()),
        expiresAt,
      });

      toast.success("Poll created successfully.");

      setQuestion("");
      setOptions(["", ""]);
      setExpiresAt("");
      setShowCreatePoll(false);

      await fetchPolls();
    } catch (error) {
      console.error("Failed to create poll:", error);

      toast.error(error.response?.data?.message || "Failed to create poll");
    } finally {
      setIsCreatingPoll(false);
    }
  };

  return (
    <>
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-[#1A2421]">Community Voting</h1>

        <p className="text-gray-500 mb-6">
          Vote on active community polls or create a new one.
        </p>

        {role === "admin" && (
          <button
            onClick={() => setShowCreatePoll(true)}
            className=" bg-[#1F4B43] hover:bg-green-800 text-white px-5 py-2 rounded-lg shadow mb-6"
          >
            + Create Poll
          </button>
        )}
        {role === "admin" && showCreatePoll && (
          <div className="bg-white rounded-xl shadow-md border p-6 mb-6 space-y-4">
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              required
            />
            <input
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-600"
              type="text"
              placeholder="Questions"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            {options.map((option, index) => (
              <input
                className="w-full border rounded-lg px-4 py-2"
                key={index}
                type="text"
                placeholder={`Option ${index + 1}`}
                value={option}
                onChange={(e) => {
                  const newOptions = [...options];
                  newOptions[index] = e.target.value;
                  setOptions(newOptions);
                }}
              />
            ))}
            <div className="flex justify-end gap-3">
              <button onClick={addOption}>+ Add Option</button>
              <button
                type="button"
                onClick={handleCreatePoll}
                disabled={isCreatingPoll}
                className="bg-[#1F4B43] text-white px-5 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCreatingPoll ? "Creating..." : "Create Poll"}
              </button>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            onClick={() => setActiveTab("running")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "running"
                ? "bg-[#1F4B43] text-white"
                : "text-[#1A2421] hover:bg-[#F3F6F1]"
            }`}
          >
            Running
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "completed"
                ? "bg-[#1F4B43] text-white"
                : "text-[#1A2421] hover:bg-[#F3F6F1]"
            }`}
          >
            Completed
          </button>
          <input
            type="text"
            placeholder="Search polls..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:ml-auto sm:w-auto text-[#1A2421] border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
          />
        </div>
        {polls.length === 0 ? (
          <p className="text-gray-500">No polls yet — create the first one!</p>
        ) : (
          polls.map((poll) => {
            const hasVoted = poll.voters.some((voter) => voter === userId);
            const totalVotes = poll.options.reduce(
              (sum, options) => sum + options.votes,
              0,
            );

            return (
              <div
                key={poll._id}
                className="bg-white rounded-xl shadow-md border border-gray-200 p-5 mb-5"
              >
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  {poll.question}
                </h2>
                {hasVoted ? (
                  <div>
                    {poll.options.map((option) => (
                      <div key={option._id} className="mb-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span>{option.text}</span>
                          <span>
                            {Math.round(
                              getPercentage(option.votes, totalVotes),
                            )}
                            %
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-[#1F4B43] h-2 rounded-full"
                            style={{
                              width: `${getPercentage(option.votes, totalVotes)}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>
                    {poll.options.map((option, index) => (
                      <div
                        key={option._id}
                        className="flex items-center justify-between py-2"
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name={poll._id}
                            onChange={() => setSelectedOptionIndex(index)}
                          />

                          <span>{option.text}</span>
                        </div>

                        <span className="text-sm text-gray-500">
                          {option.votes} vote{option.votes !== 1 ? "s" : ""}
                        </span>
                      </div>
                    ))}
                    <button
                      className="mt-5  bg-[#1F4B43] hover:bg-green-800 text-white px-5 py-2 rounded-lg"
                      disabled={selectedOptionIndex === null}
                      onClick={() => handleVote(poll._id)}
                    >
                      Vote
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <button
              type="button"
              onClick={() => setPage((prev) => prev - 1)}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <span className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((prev) => prev + 1)}
              disabled={page === pagination.totalPages}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default Voting;
