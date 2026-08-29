import { useState } from "react";
import api from "../../api/axios";
import { toast } from "react-toastify";
import { HandCoins } from "lucide-react";

function LoanRequest({ communityId, onSuccess }) {
  const [form, setForm] = useState({
    amount: "",
    reason: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/loans/request", {
        communityId,
        amount: Number(form.amount),
        reason: form.reason,
      });
      toast.success("Loan request submitted.");
      setForm({ amount: "", reason: "" });
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
  return (
    <div className="bg-white rounded-2xl border border-[#C9D6CD] p-6">
      <div className="flex  mt-4">
        <HandCoins className="w-6 h-6 text-[#1F4B43]" />

        <h2 className="text-xl font-semibold text-[#1A2421] mb-6">
          Request Loan
        </h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          className="w-full border border-[#C9D6CD] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
          type="number"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />
        <textarea
          className="w-full border border-[#C9D6CD] rounded-lg px-4 py-3 h-24 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
          placeholder="Reason"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className=" bg-[#1F4B43] text-white pX-8 py-3 pl-2 pr-2 rounded-lg font-medium hover:bg-[#163a34] transition"
          >
            Request Loan
          </button>
        </div>
      </form>
    </div>
  );
}

export default LoanRequest;
