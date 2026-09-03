import { useParams } from "react-router-dom";
import LoanRequestForm from "../components/loan/LoanRequest";
import PendingLoanList from "../components/loan/PendingLoansList";
import MyLoansList from "../components/loan/MyLoansList";
import { useState } from "react";
import { useEffect } from "react";
import api from "../api/axios";

function LoanDashboard() {
  const { communityId } = useParams();
  const [role, setRole] = useState("");
  const [refreshTrigger, setRefreshTrigger] = useState("0");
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
  return (
    <div className="min-h-screen bg-[#F3F6F1] px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-[#1A2421]">Loan Management</h1>
          <p className="text-[#1A2421]/60 mt-2">
            Request, track and manage community loans.
          </p>
        </div>
        <LoanRequestForm
          onSuccess={() => setRefreshTrigger(refreshTrigger + 1)}
          communityId={communityId}
        />
        <MyLoansList
          communityId={communityId}
          refreshTrigger={refreshTrigger}
        />
        {role === "admin" && <PendingLoanList communityId={communityId} />}
      </div>
    </div>
  );
}

export default LoanDashboard;
