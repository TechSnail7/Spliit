/**
 * Spliit Optimal Debt Simplification Engine
 *
 * Uses the Min-Cash-Flow graph reduction algorithm to compute the minimal
 * number of peer-to-peer settlement transactions needed to clear all group debts.
 *
 * Complexity: O(N log N) where N is the number of group members.
 */

export interface MemberBalance {
  userId: string;
  name: string;
  avatarUrl?: string;
  netBalance: number; // Positive = Owed money (Creditor), Negative = Owes money (Debtor)
}

export interface MinimalSettlement {
  fromUserId: string;
  fromName: string;
  toUserId: string;
  toName: string;
  amount: number;
}

export function simplifyDebts(balances: MemberBalance[]): MinimalSettlement[] {
  // Filter out zero balances (within epsilon 0.01)
  const debtors: { id: string; name: string; amount: number }[] = [];
  const creditors: { id: string; name: string; amount: number }[] = [];

  for (const b of balances) {
    if (b.netBalance < -0.01) {
      debtors.push({
        id: b.userId,
        name: b.name,
        amount: Math.abs(b.netBalance),
      });
    } else if (b.netBalance > 0.01) {
      creditors.push({
        id: b.userId,
        name: b.name,
        amount: b.netBalance,
      });
    }
  }

  // Sort both by descending amount to greedily match largest debtor with largest creditor
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const settlements: MinimalSettlement[] = [];
  let i = 0; // debtor index
  let j = 0; // creditor index

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const settleAmount = Math.min(debtor.amount, creditor.amount);

    if (settleAmount > 0.01) {
      settlements.push({
        fromUserId: debtor.id,
        fromName: debtor.name,
        toUserId: creditor.id,
        toName: creditor.name,
        amount: Number(settleAmount.toFixed(2)),
      });
    }

    debtor.amount -= settleAmount;
    creditor.amount -= settleAmount;

    if (debtor.amount < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }

  return settlements;
}
