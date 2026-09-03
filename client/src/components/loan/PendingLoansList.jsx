import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { Building2, CircleDollarSign, FileText, Check, X } from "lucide-react";

function PendingLoansList({ communityId }) {
  const [pendingLoans, setPendingLoans] = useState([]);
  const [processingLoanId, setProcessingLoanId] = useState(null);

  const fetchPendingLoansList = async () => {
    const res = await api.get("/loans/pending", { params: { communityId } });
    setPendingLoans(res.data.data);
  };

  const handleReview = async (loanId, status) => {
    if (processingLoanId) return;

    try {
      setProcessingLoanId(loanId);

      await api.put(`/loans/${loanId}/review`, {
        status,
      });

      toast.success(`Loan ${status} successfully`);
      await fetchPendingLoansList();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to review loan request.",
      );
    } finally {
      setProcessingLoanId(null);
    }
  };

  useEffect(() => {
    fetchPendingLoansList();
  }, [communityId]);

  return (
    <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-[#1A2421] mb-6">
        Pending Loan Requests
      </h2>

      {pendingLoans.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No pending loan requests found.
        </div>
      ) : (
        <div className="space-y-4">
          {pendingLoans.map((pendingLoan) => (
            <div
              key={pendingLoan._id}
              className="border border-[#C9D6CD] rounded-xl p-5 flex justify-between items-center"
            >
              <div>
                <h3 className="font-semibold text-[#1A2421]">
                  {pendingLoan.borrowerId.name}
                </h3>

                <p className="text-sm text-gray-500">
                  {pendingLoan.borrowerId.email}
                </p>

                <div className="flex items-center gap-2 mt-2">
                  <Building2 className="w-4 h-4 text-gray-500" />
                  <span className="font-medium">Community:</span>{" "}
                  {pendingLoan.communityId.name}
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <CircleDollarSign className="w-4 h-4 text-[#1F4B43]" />
                  <span className="font-medium">Amount:</span> ₹
                  {pendingLoan.amount}
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <FileText className="w-4 h-4 text-gray-500" />
                  <span className="font-medium">Reason:</span>{" "}
                  {pendingLoan.reason}
                </div>
              </div>
              <div className="flex  gap-2">
                <button
                  onClick={() => handleReview(pendingLoan._id, "approved")}
                  disabled={processingLoanId === pendingLoan._id}
                  className="flex items-center gap-2 bg-[#1F4B43] text-white px-4 py-2 rounded-lg hover:bg-[#163a34] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {processingLoanId === pendingLoan._id
                      ? "Processing..."
                      : "Approve"}
                  </span>
                </button>

                <button
                  onClick={() => handleReview(pendingLoan._id, "rejected")}
                  disabled={processingLoanId === pendingLoan._id}
                  className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <X className="w-4 h-4" />
                  <span>
                    {processingLoanId === pendingLoan._id
                      ? "Processing..."
                      : "Reject"}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default PendingLoansList;
