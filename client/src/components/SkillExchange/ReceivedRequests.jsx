import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import socket from "../../sockets";
import { Wrench, MessageSquare, Check, X } from "lucide-react";

function ReceivedRequests({ communityId, onUpdate }) {
  const [requests, setRequests] = useState([]);
  const [processingRequestId, setProcessingRequestId] = useState(null);

  const fetchReceivedRequests = async () => {
    try {
      const res = await api.get("/skills/requests", {
        params: { type: "received", communityId },
      });
      setRequests(res.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };

  useEffect(() => {
    fetchReceivedRequests();
  }, [communityId]);

  useEffect(() => {
    const handleNewRequest = () => {
      toast.info("You received a new skill help request.");
      fetchReceivedRequests();
    };
    socket.on("skill_request_received", handleNewRequest);
    return () => socket.off("skill_request_received", handleNewRequest);
  }, [communityId]);

  const handleRespond = async (requestId, status) => {
    if (processingRequestId) return;

    try {
      setProcessingRequestId(requestId);

      await api.put(`/skills/requests/${requestId}`, { status });

      toast.success(`Request ${status} successfully`);
      await fetchReceivedRequests();
      onUpdate?.();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update request.");
    } finally {
      setProcessingRequestId(null);
    }
  };
  const pendingOnly = requests.filter((r) => r.status === "pending");

  return (
    <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-[#1A2421] mb-6">
        Help Requests Received
      </h2>

      {pendingOnly.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No pending requests right now.
        </div>
      ) : (
        <div className="space-y-4">
          {pendingOnly.map((req) => (
            <div
              key={req._id}
              className="border border-[#C9D6CD] rounded-xl p-5 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-[#1F4B43]" />
                  <span className="font-semibold text-[#1A2421]">
                    {req.requesterId.name}
                  </span>
                  <span className="text-sm text-gray-400">
                    wants help with {req.skill}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <MessageSquare className="w-4 h-4 text-gray-500" />
                  <p className="text-sm text-gray-500">{req.message}</p>
                </div>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <button
                  onClick={() => handleRespond(req._id, "accepted")}
                  disabled={processingRequestId !== null}
                  className="flex w-full items-center justify-center gap-2 bg-[#1F4B43] text-white px-4 py-2 rounded-lg hover:bg-[#163a34] disabled:opacity-60 disabled:cursor-not-allowed sm:w-auto"
                >
                  <Check className="w-4 h-4" />
                  {processingRequestId === req._id ? "Processing..." : "Accept"}
                </button>
                <button
                  onClick={() => handleRespond(req._id, "declined")}
                  disabled={processingRequestId !== null}
                  className="flex w-full items-center justify-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed sm:w-auto"
                >
                  <X className="w-4 h-4" />
                  {processingRequestId === req._id
                    ? "Processing..."
                    : "Decline"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReceivedRequests;
