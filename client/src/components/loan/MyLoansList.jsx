import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Building2, CircleDollarSign, FileText, Check, X } from "lucide-react";

function MyLoansList({ communityId, refreshTrigger }) {
  const [loans, setLoans] = useState([]);

  const fetchLoans = async () => {
    const res = await api.get(`/loans/myloans?communityId=${communityId}`);
    setLoans(res.data.data);
  };
  useEffect(() => {
    fetchLoans();
  }, [communityId, refreshTrigger]);

  return (
    <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-[#1A2421] mb-6">
        My Loan Requests
      </h2>

      {loans.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No loan requests found.
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => (
            <div
              key={loan._id}
              className="border border-[#C9D6CD] rounded-xl p-5"
            >
              <div className="flex items-center gap-2 mt-2">
                <Building2 className="w-4 h-4 text-gray-500" />
                <span className="font-medium">Community:</span>{" "}
                {loan.communityId.name}
              </div>

              <div className="flex items-center gap-2 mt-2">
                <CircleDollarSign className="w-4 h-4 text-[#1F4B43]" />
                <span className="font-medium">Amount:</span> ₹{loan.amount}
              </div>

              <div className="flex items-center gap-2 mt-2">
                <FileText className="w-4 h-4 text-gray-500" />
                <span className="font-medium">Reason:</span> {loan.reason}
              </div>

              <div className="mt-4 flex items-center gap-3 flex-wrap">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    loan.status === "approved"
                      ? "bg-green-100 text-green-700"
                      : loan.status === "paid"
                        ? "bg-blue-100 text-blue-700"
                        : loan.status === "completed"
                          ? "bg-purple-100 text-purple-700"
                          : loan.status === "overdue"
                            ? "bg-orange-100 text-orange-700"
                            : loan.status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                </span>

                {loan.dueDate && (
                  <span className="text-sm text-gray-500">
                    Due: {new Date(loan.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyLoansList;
