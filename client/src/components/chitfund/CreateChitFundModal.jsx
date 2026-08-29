import { useState } from "react";
import api from "../../api/axios";

function CreateChitFundModal({ communityId, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [monthlyAmount, setMonthlyAmount] = useState("");
  const [maxMembers, setMaxMembers] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await api.post(`/chitfund/${communityId}/create`, {
        name,
        monthlyAmount: Number(monthlyAmount),
        maxMembers: Number(maxMembers),
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create fund.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 mb-6 space-y-4 w-full max-w-md">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Create Chit Fund
        </h2>
        <div
          className="bg-white rounded-xl shadow-md border border-gray-200 p-6 w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Fund name (e.g. Diwali Fund)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
            />

            <input
              type="number"
              placeholder="Monthly amount (₹)"
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(e.target.value)}
              required
              min="1"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
            />

            <input
              type="number"
              placeholder="Maximum members"
              value={maxMembers}
              onChange={(e) => setMaxMembers(e.target.value)}
              required
              min="2"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1F4B43]"
            />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="border border-[#1F4B43] text-[#1F4B43] hover:bg-[#F3F6F1] px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#1F4B43] hover:bg-green-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-5 py-2 rounded-lg transition-colors"
              >
                {isSubmitting ? "Creating..." : "Create Fund"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateChitFundModal;
