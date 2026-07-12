import { describe, it, expect } from "vitest";
import {
  computeGroupLedger,
  calculateSplitAmounts,
  GroupMemberInfo,
  ExpenseRecord,
  SettlementRecord,
} from "../lib/ledger/calculations";

describe("Spliit Ledger Calculations", () => {
  const members: GroupMemberInfo[] = [
    { userId: "u1", name: "Alice" },
    { userId: "u2", name: "Bob" },
    { userId: "u3", name: "Charlie" },
  ];

  it("calculates EQUAL splits accurately ensuring total sums to exact amount", () => {
    const splits = calculateSplitAmounts(100, ["u1", "u2", "u3"], "EQUAL");
    expect(splits).toHaveLength(3);
    const sum = splits.reduce((acc, s) => acc + s.amount, 0);
    expect(sum).toBe(100);
  });

  it("calculates PERCENTAGE splits correctly", () => {
    const splits = calculateSplitAmounts(200, ["u1", "u2"], "PERCENTAGE", {
      u1: 60,
      u2: 40,
    });
    expect(splits).toEqual([
      { userId: "u1", amount: 120, share: 60 },
      { userId: "u2", amount: 80, share: 40 },
    ]);
  });

  it("calculates net balances across expenses and settlements accurately", () => {
    const expenses: ExpenseRecord[] = [
      {
        id: "exp-1",
        amount: 300,
        payerId: "u1",
        category: "lodging",
        splits: [
          { userId: "u1", amount: 100 },
          { userId: "u2", amount: 100 },
          { userId: "u3", amount: 100 },
        ],
      },
    ];

    const settlements: SettlementRecord[] = [
      { payerId: "u2", payeeId: "u1", amount: 100 },
    ];

    const summary = computeGroupLedger(members, expenses, settlements);

    expect(summary.totalSpend).toBe(300);
    const aliceBal = summary.memberBalances.find((b) => b.userId === "u1")?.netBalance;
    const bobBal = summary.memberBalances.find((b) => b.userId === "u2")?.netBalance;
    const charlieBal = summary.memberBalances.find((b) => b.userId === "u3")?.netBalance;

    expect(aliceBal).toBe(100); // Alice paid 300, owed 100 herself, received 100 settlement -> net +100
    expect(bobBal).toBe(0); // Bob owed 100, paid 100 -> net 0
    expect(charlieBal).toBe(-100); // Charlie still owes 100 -> net -100
  });
});
