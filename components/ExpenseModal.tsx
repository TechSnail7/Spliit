"use client";

import { useState } from "react";
import { X, Plus, DollarSign, Users, PieChart, Hash, Check } from "lucide-react";

interface Member {
  userId: string;
  name: string;
}

interface ExpenseModalProps {
  groupId: string;
  members: Member[];
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type SplitMode = "EQUAL" | "EXACT" | "PERCENTAGE" | "SHARES";

export default function ExpenseModal({
  groupId,
  members,
  isOpen,
  onClose,
  onSuccess,
}: ExpenseModalProps) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");
  const [payerId, setPayerId] = useState(members[0]?.userId || "");
  const [splitMode, setSplitMode] = useState<SplitMode>("EQUAL");
  const [selectedMembers, setSelectedMembers] = useState<string[]>(
    members.map((m) => m.userId)
  );
  const [customValues, setCustomValues] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleMemberToggle = (userId: string) => {
    if (selectedMembers.includes(userId)) {
      if (selectedMembers.length === 1) return; // keep at least 1
      setSelectedMembers(selectedMembers.filter((id) => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleCustomChange = (userId: string, val: string) => {
    const num = parseFloat(val) || 0;
    setCustomValues({ ...customValues, [userId]: num });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Please enter a valid amount greater than zero.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch(`/api/groups/${groupId}/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          amount: parsedAmount,
          category,
          payerId: payerId || members[0]?.userId,
          splitMode,
          participantIds: selectedMembers,
          customValues: splitMode !== "EQUAL" ? customValues : undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to create expense");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 border border-slate-700 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-xl font-bold text-white">Add Collaborative Expense</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                Description
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Wagyu Omakase Dinner"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                Amount ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                Paid By
              </label>
              <select
                value={payerId}
                onChange={(e) => setPayerId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              >
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="food">Food & Dining</option>
                <option value="travel">Travel & Transport</option>
                <option value="lodging">Lodging & Hotel</option>
                <option value="activity">Activity & Tickets</option>
                <option value="utilities">Utilities & Home</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Split Modes */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-400 uppercase">
              Split Strategy
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(["EQUAL", "EXACT", "PERCENTAGE", "SHARES"] as SplitMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSplitMode(mode)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                    splitMode === mode
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Participants & Custom Split Values */}
          <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-800 rounded-xl p-3 bg-slate-900/40">
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
              Participants ({selectedMembers.length})
            </label>
            {members.map((m) => {
              const isSelected = selectedMembers.includes(m.userId);
              return (
                <div
                  key={m.userId}
                  className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-slate-800/50"
                >
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm font-medium text-slate-200">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleMemberToggle(m.userId)}
                      className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500"
                    />
                    {m.name}
                  </label>

                  {isSelected && splitMode !== "EQUAL" && (
                    <div className="w-24">
                      <input
                        type="number"
                        step="any"
                        placeholder={
                          splitMode === "PERCENTAGE" ? "%" : splitMode === "SHARES" ? "Shares" : "$"
                        }
                        onChange={(e) => handleCustomChange(m.userId, e.target.value)}
                        className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-right text-xs text-white"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
