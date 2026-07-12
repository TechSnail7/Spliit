"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, DollarSign, ArrowRight, Plus, Sparkles, Receipt } from "lucide-react";

interface GroupCardData {
  id: string;
  name: string;
  description?: string;
  category: string;
  currency: string;
  memberCount: number;
  members: { id: string; name: string; avatarUrl?: string }[];
  totalSpend: number;
}

export default function HomePage() {
  const [groups, setGroups] = useState<GroupCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/groups")
      .then((res) => res.json())
      .then((data) => {
        setGroups(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-10">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-emerald-950/40 border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Next.js 14 + Prisma + Min-Cash-Flow Debt Graph
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Collaborative Expense <br />
            <span className="gradient-text">Management System</span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg">
            Automate group debt tracking and ledger management. Instantly simplify
            complex multi-party debts down to the theoretical minimum peer-to-peer settlements.
          </p>
        </div>
      </div>

      {/* Groups Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Collaborative Groups
            </h2>
            <p className="text-sm text-slate-400">
              Select a group to manage shared expenses or simplify balances.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-48 rounded-2xl bg-slate-900/50 border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : groups.length === 0 ? (
          <div className="glass-card p-12 text-center space-y-4">
            <Receipt className="w-12 h-12 text-slate-500 mx-auto" />
            <h3 className="text-lg font-semibold text-white">No Groups Found</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Run `npm run db:seed` to populate the database with realistic Tokyo Trip and Roommate expenses.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groups.map((group) => (
              <Link
                key={group.id}
                href={`/groups/${group.id}`}
                className="glass-card-hover p-6 flex flex-col justify-between group block"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                        {group.category}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-2 group-hover:text-emerald-400 transition-colors">
                        {group.name}
                      </h3>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Total Spend</div>
                      <div className="text-lg font-bold text-white">
                        ${group.totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 line-clamp-2">
                    {group.description || "Shared collaborative expenses"}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center -space-x-2 overflow-hidden">
                    {group.members.map((m) => (
                      <div
                        key={m.id}
                        className="inline-block h-8 w-8 rounded-full ring-2 ring-slate-900 bg-slate-800 text-white flex items-center justify-center text-xs font-bold"
                        title={m.name}
                      >
                        {m.avatarUrl ? (
                          <img
                            src={m.avatarUrl}
                            alt={m.name}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          m.name.charAt(0)
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform">
                    View Ledger <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
