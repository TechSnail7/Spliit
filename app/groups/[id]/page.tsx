"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Plus,
  Receipt,
  Sparkles,
  DollarSign,
  ArrowRight,
  Wallet,
  Users,
  CheckCircle,
  Tag,
} from "lucide-react";
import ExpenseModal from "@/components/ExpenseModal";
import SettlementModal from "@/components/SettlementModal";
import BalanceGraph from "@/components/BalanceGraph";
import { MinimalSettlement } from "@/lib/algorithm/simplifyDebts";

export default function GroupDashboardPage() {
  const params = useParams();
  const groupId = params.id as string;

  const [groupData, setGroupData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"ledger" | "settlements" | "balances">("ledger");

  // Modals
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [settleDefaults, setSettleDefaults] = useState<{
    payerId?: string;
    payeeId?: string;
    amount?: number;
  }>({});

  const fetchGroupData = async () => {
    try {
      const res = await fetch(`/api/groups/${groupId}`);
      const data = await res.json();
      setGroupData(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (groupId) fetchGroupData();
  }, [groupId]);

  const handleQuickSettle = (settlement: MinimalSettlement) => {
    setSettleDefaults({
      payerId: settlement.fromUserId,
      payeeId: settlement.toUserId,
      amount: settlement.amount,
    });
    setIsSettleOpen(true);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 rounded-3xl bg-slate-900/60 border border-slate-800 animate-pulse" />
        <div className="h-64 rounded-3xl bg-slate-900/60 border border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!groupData || groupData.error) {
    return (
      <div className="glass-card p-12 text-center space-y-3">
        <h3 className="text-xl font-bold text-white">Group Not Found</h3>
      </div>
    );
  }

  const { group, ledger, minimalSettlements, expenses, settlements } = groupData;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
              {group.category}
            </span>
            <span className="text-xs text-slate-400">
              {group.members.length} Members
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            {group.name}
          </h1>
          <p className="text-sm text-slate-400 max-w-xl">
            {group.description || "Collaborative shared group expenses"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setSettleDefaults({});
              setIsSettleOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-slate-200 transition-all"
          >
            Settle Up
          </button>
          <button
            onClick={() => setIsExpenseOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5 border border-slate-800">
          <span className="text-xs text-slate-400 uppercase font-semibold">
            Total Group Spend
          </span>
          <div className="text-2xl font-bold text-white mt-1">
            ${ledger.totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="glass-card p-5 border border-slate-800">
          <span className="text-xs text-slate-400 uppercase font-semibold">
            Optimal Settlements Required
          </span>
          <div className="text-2xl font-bold text-emerald-400 mt-1 flex items-center gap-2">
            {minimalSettlements.length}
            <span className="text-xs font-normal text-slate-400">
              (Min-Cash-Flow)
            </span>
          </div>
        </div>

        <div className="glass-card p-5 border border-slate-800">
          <span className="text-xs text-slate-400 uppercase font-semibold">
            Total Transactions Logged
          </span>
          <div className="text-2xl font-bold text-white mt-1">
            {expenses.length + settlements.length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab("ledger")}
          className={`pb-3 font-semibold text-sm transition-all border-b-2 ${
            activeTab === "ledger"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          Expense Ledger ({expenses.length})
        </button>
        <button
          onClick={() => setActiveTab("settlements")}
          className={`pb-3 font-semibold text-sm transition-all border-b-2 ${
            activeTab === "settlements"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          Minimal Settlements ({minimalSettlements.length})
        </button>
        <button
          onClick={() => setActiveTab("balances")}
          className={`pb-3 font-semibold text-sm transition-all border-b-2 ${
            activeTab === "balances"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          Member Balances
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "ledger" && (
        <div className="space-y-3">
          {expenses.length === 0 ? (
            <div className="glass-card p-10 text-center text-slate-400">
              No expenses recorded yet. Click Add Expense to get started!
            </div>
          ) : (
            expenses.map((exp: any) => (
              <div
                key={exp.id}
                className="glass-card p-5 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400 font-bold">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">{exp.title}</h4>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span>Paid by <strong className="text-slate-200">{exp.payer.name}</strong></span>
                      <span>•</span>
                      <span className="uppercase">{exp.category}</span>
                      <span>•</span>
                      <span>Split {exp.splitMode}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-bold text-white">
                    ${exp.amount.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-400">
                    Across {exp.splits.length} participants
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "settlements" && (
        <BalanceGraph
          settlements={minimalSettlements}
          onSettleClick={handleQuickSettle}
        />
      )}

      {activeTab === "balances" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ledger.memberBalances.map((m: any) => {
            const isCreditor = m.netBalance > 0.01;
            const isDebtor = m.netBalance < -0.01;
            return (
              <div
                key={m.userId}
                className="glass-card p-5 border border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-white">{m.name}</h4>
                    <span className="text-xs text-slate-400">
                      {isCreditor
                        ? "Owed money"
                        : isDebtor
                        ? "Owes money"
                        : "Settled up"}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-lg font-bold ${
                      isCreditor
                        ? "text-emerald-400"
                        : isDebtor
                        ? "text-rose-400"
                        : "text-slate-400"
                    }`}
                  >
                    {isCreditor ? "+" : ""}
                    ${m.netBalance.toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <ExpenseModal
        groupId={group.id}
        members={group.members.map((m: any) => ({
          userId: m.userId,
          name: m.name,
        }))}
        isOpen={isExpenseOpen}
        onClose={() => setIsExpenseOpen(false)}
        onSuccess={fetchGroupData}
      />

      <SettlementModal
        groupId={group.id}
        members={group.members.map((m: any) => ({
          userId: m.userId,
          name: m.name,
        }))}
        isOpen={isSettleOpen}
        onClose={() => setIsSettleOpen(false)}
        onSuccess={fetchGroupData}
        defaultPayerId={settleDefaults.payerId}
        defaultPayeeId={settleDefaults.payeeId}
        defaultAmount={settleDefaults.amount}
      />
    </div>
  );
}
