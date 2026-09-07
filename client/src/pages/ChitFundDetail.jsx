import { useState } from "react";
import { useParams } from "react-router-dom";
import { useEffect, useRef } from "react";
import api from "../api/axios";
import socket from "../sockets";
import WinnerReveal from "../components/chitfund/WinnerReveal";
import useCommunityRole from "../hooks/useCommunityRole";
import { toast } from "react-toastify";

function ChitFundDetail() {
  const { communityId, cycleId } = useParams();
  const [fundDetails, setFundDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isRevealing, setIsRevealing] = useState(false);
  const [winner, setWinner] = useState(null);
  const [showWinnerReveal, setShowWinnerReveal] = useState(false);
  const communityRole = useCommunityRole(communityId);
  const fundDetailsRef = useRef(null);
  const currentUserId = localStorage.getItem("userId");

  const handlePayment = async (memberId) => {
    try {
      await api.post(`/chitfund/${cycleId}/payment-request`, {
        memberId,
        roundNumber: fundDetails.currentRoundNumber,
      });

      toast.success("Payment request submitted");
      fetchFundDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit payment request",
      );
    }
  };

  const handleApprovePayment = async (memberId) => {
    try {
      await api.put(`/chitfund/${cycleId}/payment/approve`, {
        memberId,
        roundNumber: fundDetails.currentRoundNumber,
      });

      toast.success("Payment marked as paid");
      fetchFundDetails();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to approve payment");
    }
  };

  const handleJoinFund = async () => {
    try {
      await api.post(`/chitfund/${communityId}/${cycleId}/join`);
      toast.success("Joined chit fund successfully!");
      fetchFundDetails();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to join chit fund");
    }
  };
  const handleRevealWinner = async () => {
    if (isRevealing) return;
    try {
      setIsRevealing(true);
      await api.put(`/chitfund/${cycleId}/reveal`);
    } catch (error) {
      console.error("Reveal winner error:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to reveal winner.");
    } finally {
      setIsRevealing(false);
    }
  };
  const fetchFundDetails = async () => {
    try {
      setIsLoading(true);
      setError("");
      const res = await api.get(`/chitfund/${cycleId}/status`);
      const data = res.data.data;

      setFundDetails(data);
      fundDetailsRef.current = data;
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load chit fund details.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!cycleId) return;

    fetchFundDetails();
  }, [cycleId]);

  useEffect(() => {
    if (!cycleId) return;

    const handleWinnerRevealed = (result) => {
      const members = fundDetailsRef.current?.members || [];

      const winnerMember = members.find((member) => {
        const memberId = member.userId?._id || member.userId;

        return memberId.toString() === result.winnerId.toString();
      });

      if (!winnerMember) return;

      setWinner({
        id: winnerMember.userId?._id || winnerMember.userId,

        name: winnerMember.name,

        round: result.round,
      });

      setShowWinnerReveal(true);

      fetchFundDetails();
    };
    socket.on("chit_winner_revealed", handleWinnerRevealed);

    return () => {
      socket.off("chit_winner_revealed", handleWinnerRevealed);
    };
  }, [cycleId]);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <p className="text-gray-500 text-center py-10">Loading chit fund...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4">
          {error}
        </div>
      </div>
    );
  }

  if (!fundDetails) {
    return null;
  }
  const isCompleted = fundDetails.status === "completed";
  const allPaid =
    fundDetails?.members?.length > 0 &&
    fundDetails.members.every((member) =>
      member.payments?.some(
        (payment) =>
          payment.roundNumber === fundDetails.currentRoundNumber &&
          payment.status === "paid",
      ),
    );
  const hasReachedMaxMembers =
    fundDetails.members.length === fundDetails.maxMembers;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1A2421]">
          {fundDetails.name}
        </h1>

        <p className="text-gray-500 mt-1">Chit Fund Details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-sm text-gray-500">Monthly Amount</p>

          <p className="text-2xl font-bold text-[#1F4B43] mt-1">
            ₹{fundDetails.monthlyAmount}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-sm text-gray-500">Current Round</p>

          <p className="text-2xl font-bold text-[#1F4B43] mt-1">
            {fundDetails.status === "open"
              ? "Waiting for members"
              : fundDetails.status === "completed"
                ? "Completed"
                : `Round ${fundDetails.currentRoundNumber}`}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-sm text-gray-500">Total Members</p>

          <p className="text-2xl font-bold text-[#1F4B43] mt-1">
            {fundDetails.members.length}
          </p>
        </div>
      </div>
      {fundDetails.status === "open" &&
        communityRole !== "admin" &&
        !fundDetails.members.some(
          (member) => member.userId?.toString() === currentUserId?.toString(),
        ) && (
          <button
            onClick={handleJoinFund}
            className="mb-4 bg-[#1F4B43] text-white px-5 py-2 rounded-lg"
          >
            Join Chit Fund
          </button>
        )}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-[#1A2421] mb-4">Members</h2>
        <div className="space-y-3">
          {fundDetails.members.length === 0 ? (
            <p className="text-gray-500">
              No members joined yet. Be the first to join.
            </p>
          ) : (
            fundDetails.members.map((member) => {
              const currentPayment = member.payments?.find(
                (payment) =>
                  payment.roundNumber === fundDetails.currentRoundNumber,
              );

              const isPaid = currentPayment?.status === "paid";
              return (
                <div
                  key={member.userId}
                  className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3"
                >
                  <div className="w-full border border-gray-200 rounded-lg px-4 py-3">
                    <div>
                      <p className="font-medium text-[#1A2421]">
                        {member.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        {fundDetails.status === "open"
                          ? "Waiting for members"
                          : member.hasWon
                            ? "Already won"
                            : currentPayment?.status === "paid"
                              ? "Eligible for winner"
                              : currentPayment?.status === "pending"
                                ? "Payment submitted • Awaiting admin verification"
                                : "Waiting for payment"}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          fundDetails.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : currentPayment?.status === "paid"
                              ? "bg-green-100 text-green-700"
                              : currentPayment?.status === "rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {fundDetails.status === "completed"
                          ? "Completed"
                          : currentPayment?.status === "paid"
                            ? "Paid"
                            : currentPayment?.status === "rejected"
                              ? "Rejected"
                              : currentPayment?.status === "pending"
                                ? "Payment Submitted"
                                : "Not Paid"}
                      </span>

                      {fundDetails.status !== "completed" &&
                        member.userId?.toString() ===
                          currentUserId?.toString() &&
                        !currentPayment && (
                          <button
                            onClick={() => handlePayment(member.userId)}
                            className="ml-3 bg-[#1F4B43] text-white px-3 py-1 rounded"
                          >
                            Pay ₹{fundDetails.monthlyAmount}
                          </button>
                        )}

                      {communityRole === "admin" &&
                        currentPayment?.status === "pending" && (
                          <button
                            onClick={() => handleApprovePayment(member.userId)}
                            className="ml-3 bg-green-700 text-white px-3 py-1 rounded"
                          >
                            Mark as Paid
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {communityRole === "admin" &&
          hasReachedMaxMembers &&
          allPaid &&
          fundDetails.readyToReveal &&
          fundDetails.status !== "completed" && (
            <div className="mt-6 flex justify-end">
              {fundDetails.status === "completed" ? (
                <p className="text-green-700 font-medium">
                  🎉 Chit fund completed
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleRevealWinner}
                  disabled={isRevealing}
                  className="bg-[#1F4B43] hover:bg-green-800 disabled:bg-gray-300 text-white px-6 py-3 rounded-lg"
                >
                  {isRevealing ? "Revealing..." : "Reveal Winner"}
                </button>
              )}
            </div>
          )}
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-[#1A2421] mb-4">
          Round History
        </h2>

        <div className="space-y-3">
          {fundDetails.rounds?.length === 0 ? (
            <p className="text-gray-500">No rounds available yet.</p>
          ) : (
            fundDetails.rounds.map((round) => (
              <div
                key={round.roundNumber}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-[#1A2421]">
                      Round {round.roundNumber}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Payment due:{" "}
                      {new Date(round.paymentDueDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="text-right">
                    {round.revealed ? (
                      <>
                        <p className="text-green-700 font-medium">
                          Winner Revealed
                        </p>

                        <p className="text-sm text-gray-500">
                          Winner:{" "}
                          {fundDetails.members.find((member) => {
                            const memberId =
                              member.userId?._id || member.userId;
                            return (
                              memberId?.toString() === round.winner?.toString()
                            );
                          })?.name || "Unknown"}
                        </p>
                      </>
                    ) : (
                      <p className="text-yellow-700 font-medium">
                        Not Revealed
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showWinnerReveal && winner && (
        <WinnerReveal
          winner={winner}
          onClose={() => setShowWinnerReveal(false)}
        />
      )}
    </div>
  );
}

export default ChitFundDetail;
