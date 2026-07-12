"use client";

import { ArrowRight, Sparkles, CheckCircle2, ShieldCheck } from "lucide-react";
import { MinimalSettlement } from "@/lib/algorithm/simplifyDebts";

interface BalanceGraphProps {
  settlements: MinimalSettlement[];
  onSettleClick: (settlement: MinimalSettlement) => void;
}

export default function BalanceGraph({
  settlements,
  onSettleClick,
}: BalanceGraphProps) {
  if (settlements.length === 0) {
    return (
      <div className="glass-card p-10 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
        <h4 className="text-lg font-bold text-white">All Settled Up!</h4>
        <p className="text-sm text-slate-400">
          No peer-to-peer payments required. All members have a net zero balance.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white">
              Optimal Min-Cash-Flow Settlements
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {settlements.length} {settlements.length === 1 ? "Payment" : "Payments"}
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Spliit graph reduction algorithm minimized peer-to-peer transfers to the theoretical minimum.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {settlements.map((s, idx) => (
          <div
            key={idx}
            className="glass-card p-5 border border-slate-800/80 hover:border-emerald-500/30 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-xs text-slate-400">Payer (Debtor)</span>
                <span className="text-base font-bold text-rose-400">
                  {s.fromName}
                </span>
              </div>

              <div className="flex flex-col items-center px-3">
                <span className="text-xs font-bold text-emerald-400">
                  ${s.amount.toFixed(2)}
                </span>
                <ArrowRight className="w-5 h-5 text-slate-500" />
              </div>

              <div className="flex flex-col">
                <span className="text-xs text-slate-400">Payee (Creditor)</span>
                <span className="text-base font-bold text-emerald-400">
                  {s.toName}
                </span>
              </div>
            </div>

            <button
              onClick={() => onSettleClick(s)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-all"
            >
              Settle Up
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
