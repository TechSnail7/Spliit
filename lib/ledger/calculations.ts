/**
 * Spliit Ledger Calculations & Split Helper
 */

import { MemberBalance } from "../algorithm/simplifyDebts";

export interface GroupMemberInfo {
  userId: string;
  name: string;
  avatarUrl?: string;
}

export interface ExpenseRecord {
  id: string;
  amount: number;
  payerId: string;
  category: string;
  splits: {
    userId: string;
    amount: number;
  }[];
}

export interface SettlementRecord {
  payerId: string;
  payeeId: string;
  amount: number;
}

export interface GroupLedgerSummary {
  totalSpend: number;
  categoryBreakdown: Record<string, number>;
  memberBalances: MemberBalance[];
}

/**
 * Compute total spend, category totals, and net balances for all group members.
 */
export function computeGroupLedger(
  members: GroupMemberInfo[],
  expenses: ExpenseRecord[],
  settlements: SettlementRecord[] = []
): GroupLedgerSummary {
  const balanceMap = new Map<string, number>();
  const categoryBreakdown: Record<string, number> = {};
  let totalSpend = 0;

  for (const m of members) {
    balanceMap.set(m.userId, 0);
  }

  // Process expenses
  for (const exp of expenses) {
    totalSpend += exp.amount;
    categoryBreakdown[exp.category] = (categoryBreakdown[exp.category] || 0) + exp.amount;

    // Credit payer
    const payerBal = balanceMap.get(exp.payerId) || 0;
    balanceMap.set(exp.payerId, payerBal + exp.amount);

    // Debit participants
    for (const split of exp.splits) {
      const splitBal = balanceMap.get(split.userId) || 0;
      balanceMap.set(split.userId, splitBal - split.amount);
    }
  }

  // Process settlements (peer-to-peer payments)
  for (const st of settlements) {
    // Payer paid money -> credit their net balance
    const payerBal = balanceMap.get(st.payerId) || 0;
    balanceMap.set(st.payerId, payerBal + st.amount);

    // Payee received money -> debit their net balance
    const payeeBal = balanceMap.get(st.payeeId) || 0;
    balanceMap.set(st.payeeId, payeeBal - st.amount);
  }

  const memberBalances: MemberBalance[] = members.map((m) => ({
    userId: m.userId,
    name: m.name,
    avatarUrl: m.avatarUrl,
    netBalance: Number((balanceMap.get(m.userId) || 0).toFixed(2)),
  }));

  return {
    totalSpend: Number(totalSpend.toFixed(2)),
    categoryBreakdown,
    memberBalances,
  };
}

/**
 * Calculate individual split amounts based on selected mode.
 */
export function calculateSplitAmounts(
  totalAmount: number,
  participants: string[],
  splitMode: "EQUAL" | "EXACT" | "PERCENTAGE" | "SHARES",
  customValues?: Record<string, number>
): { userId: string; amount: number; share?: number }[] {
  if (participants.length === 0) return [];

  if (splitMode === "EQUAL") {
    const each = Number((totalAmount / participants.length).toFixed(2));
    // Handle rounding pennies on last participant
    let sum = 0;
    return participants.map((userId, idx) => {
      let amt = each;
      if (idx === participants.length - 1) {
        amt = Number((totalAmount - sum).toFixed(2));
      } else {
        sum += amt;
      }
      return { userId, amount: amt };
    });
  }

  if (splitMode === "EXACT" && customValues) {
    return participants.map((userId) => ({
      userId,
      amount: Number((customValues[userId] || 0).toFixed(2)),
    }));
  }

  if (splitMode === "PERCENTAGE" && customValues) {
    return participants.map((userId) => {
      const pct = customValues[userId] || 0;
      const amt = Number(((totalAmount * pct) / 100).toFixed(2));
      return { userId, amount: amt, share: pct };
    });
  }

  if (splitMode === "SHARES" && customValues) {
    const totalShares = participants.reduce((acc, uid) => acc + (customValues[uid] || 1), 0);
    return participants.map((userId) => {
      const shares = customValues[userId] || 1;
      const amt = Number(((totalAmount * shares) / totalShares).toFixed(2));
      return { userId, amount: amt, share: shares };
    });
  }

  return [];
}
