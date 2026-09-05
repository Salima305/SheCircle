import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/axios";
import socket from "../../sockets";
import {
  Wrench,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
} from "lucide-react";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700",
  accepted: "bg-green-100 text-green-700",
  declined: "bg-red-100 text-red-700",
};

const statusIcons = {
  pending: Clock,
  accepted: CheckCircle2,
  declined: XCircle,
};

function SentRequests({ communityId, refreshTrigger }) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);

  const fetchSentRequests = async () => {
    try {
      const res = await api.get("/skills/requests", {
        params: { type: "sent", communityId },
      });
      setRequests(res.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };

  const handleMessage = (memberId) => {
    sessionStorage.setItem(`shecircle_chat_${communityId}`, memberId);
    navigate(`/community/${communityId}/chat`);
  };

  useEffect(() => {
    fetchSentRequests();
  }, [communityId, refreshTrigger]);

  useEffect(() => {
    const handleUpdate = (data) => {
      toast.info(`Your request was ${data.status}.`);
      fetchSentRequests();
    };
    socket.on("skill_request_updated", handleUpdate);
    return () => socket.off("skill_request_updated", handleUpdate);
  }, [communityId]);

  return (
    <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-[#1A2421] mb-6">My Requests</h2>

      {requests.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          You haven't requested help yet.
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const StatusIcon = statusIcons[req.status];
            return (
              <div
                key={req._id}
                className="border border-[#C9D6CD] rounded-xl p-5 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
                    <Wrench className="w-4 h-4 text-[#1F4B43]" />
                    <span className="font-semibold text-[#1A2421]">
                      {req.skill}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{req.message}</p>
                </div>
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                  <span
                    className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusStyles[req.status]}`}
                  >
                    <StatusIcon className="w-4 h-4" />
                    {req.status}
                  </span>

                  {req.status === "accepted" && (
                    <button
                      onClick={() => handleMessage(req.receiverId._id)}
                      className="flex w-full items-center justify-center gap-2 bg-[#1F4B43] text-white px-3 py-2 rounded-lg hover:bg-[#163a34] sm:w-auto"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Message
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SentRequests;
