import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { Building2, CircleDollarSign, FileText, Check, X } from "lucide-react";

function PendingLoansList({ communityId }) {
  const [pendingLoans, setPendingLoans] = useState([]);
  const [processingLoanId, setProcessingLoanId] = useState(null);
  const [dueDates, setDueDates] = useState({});

  const fetchPendingLoansList = async () => {
    const res = await api.get("/loans/pending", { params: { communityId } });
    setPendingLoans(res.data.data);
  };

  const handleReview = async (loanId, status) => {
    if (processingLoanId) return;

    if (status === "approved" && !dueDates[loanId]) {
      toast.error("Please select a repayment due date.");
      return;
    }

    try {
      setProcessingLoanId(loanId);

      await api.put(`/loans/${loanId}/review`, {
        status,
        dueDate: status === "approved" ? dueDates[loanId] : undefined,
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
        Active Community Loans
      </h2>

      {pendingLoans.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No active loans found.
        </div>
      ) : (
        <div className="space-y-4">
          {pendingLoans.map((pendingLoan) => (
            <div
              key={pendingLoan._id}
              className="border border-[#C9D6CD] rounded-xl p-5 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center"
            >
              <div className="min-w-0 w-full">
                <h3 className="font-semibold text-[#1A2421]">
                  {pendingLoan.borrowerId.name}
                </h3>

                <p className="text-sm text-gray-500 break-words">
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
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:items-end">
                {pendingLoan.status === "pending" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-[#1A2421] mb-2">
                        Repayment Due Date
                      </label>

                      <input
                        type="date"
                        min={new Date().toISOString().split("T")[0]}
                        value={dueDates[pendingLoan._id] || ""}
                        onChange={(e) =>
                          setDueDates({
                            ...dueDates,
                            [pendingLoan._id]: e.target.value,
                          })
                        }
                        className="w-full sm:w-auto border border-[#C9D6CD] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
                      />
                    </div>

                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                      <button
                        onClick={() =>
                          handleReview(pendingLoan._id, "approved")
                        }
                        disabled={
                          processingLoanId === pendingLoan._id ||
                          !dueDates[pendingLoan._id]
                        }
                        className="flex flex-1 items-center justify-center gap-2 bg-[#1F4B43] text-white px-4 py-2 rounded-lg hover:bg-[#163a34] disabled:opacity-60 disabled:cursor-not-allowed sm:flex-none"
                      >
                        <Check className="w-4 h-4" />
                        {processingLoanId === pendingLoan._id
                          ? "Processing..."
                          : "Approve"}
                      </button>

                      <button
                        onClick={() =>
                          handleReview(pendingLoan._id, "rejected")
                        }
                        disabled={processingLoanId === pendingLoan._id}
                        className="flex flex-1 items-center justify-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed sm:flex-none"
                      >
                        <X className="w-4 h-4" />
                        {processingLoanId === pendingLoan._id
                          ? "Processing..."
                          : "Reject"}
                      </button>
                    </div>
                  </>
                )}

                {(pendingLoan.status === "approved" ||
                  pendingLoan.status === "overdue") && (
                  <button
                    onClick={() => handleReview(pendingLoan._id, "paid")}
                    disabled={processingLoanId === pendingLoan._id}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {processingLoanId === pendingLoan._id
                      ? "Processing..."
                      : "Mark Paid"}
                  </button>
                )}

                {pendingLoan.status === "paid" && (
                  <button
                    onClick={() => handleReview(pendingLoan._id, "completed")}
                    disabled={processingLoanId === pendingLoan._id}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {processingLoanId === pendingLoan._id
                      ? "Processing..."
                      : "Complete"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default PendingLoansList;
