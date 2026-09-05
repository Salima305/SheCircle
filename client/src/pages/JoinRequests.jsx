import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";

function JoinRequests() {
  const { communityId } = useParams();

  const [requests, setRequests] = useState([]);

  const fetchRequests = async () => {
    try {
      const res = await api.get(`/community/join-requests/${communityId}`);

      setRequests(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleRequest = async (requestId, status) => {
    try {
      const res = await api.put(`/community/join-requests/${requestId}`, {
        status,
      });
      toast.success(res.data.message);
      setRequests((prev) =>
        prev.filter((request) => request._id !== requestId),
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [communityId]);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Pending Join Requests</h1>

      {requests.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <p>No pending requests.</p>
        </div>
      ) : (
        requests.map((request) => (
          <div
            key={request._id}
            className="border rounded-xl p-4 mb-4 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center"
          >
            <div>
              <h2 className="font-semibold">{request.userId.name}</h2>

              <p className="text-gray-500 text-sm">{request.userId.email}</p>
            </div>

            <div className="flex w-full gap-2 sm:w-auto">
              <button
                onClick={() => handleRequest(request._id, "approved")}
                className="flex-1 bg-[#1F4B43] hover:bg-green-800 text-white px-3 py-2 rounded sm:flex-none"
              >
                Approve
              </button>
              <button
                onClick={() => handleRequest(request._id, "rejected")}
                className="flex-1 bg-red-500 hover:bg-red-800 text-white px-3 py-2 rounded sm:flex-none"
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default JoinRequests;
