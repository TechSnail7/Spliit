import { describe, it, expect } from "vitest";
import { simplifyDebts, MemberBalance } from "../lib/algorithm/simplifyDebts";

describe("simplifyDebts (Min-Cash-Flow Algorithm)", () => {
  it("simplifies a 3-person cyclic debt to zero transactions", () => {
    // Alice owes Bob $50, Bob owes Charlie $50, Charlie owes Alice $50 -> Net = 0
    const balances: MemberBalance[] = [
      { userId: "alice", name: "Alice", netBalance: 0 },
      { userId: "bob", name: "Bob", netBalance: 0 },
      { userId: "charlie", name: "Charlie", netBalance: 0 },
    ];
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(0);
  });

  it("simplifies a linear chain (Alice -> Bob -> Charlie) into a single direct payment", () => {
    // Alice owes Bob $100 (-100), Bob owes Charlie $100 (Bob net 0), Charlie is owed $100 (+100)
    const balances: MemberBalance[] = [
      { userId: "alice", name: "Alice", netBalance: -100 },
      { userId: "bob", name: "Bob", netBalance: 0 },
      { userId: "charlie", name: "Charlie", netBalance: 100 },
    ];
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      fromUserId: "alice",
      fromName: "Alice",
      toUserId: "charlie",
      toName: "Charlie",
      amount: 100,
    });
  });

  it("simplifies Tokyo Trip multi-member debt graph optimally", () => {
    // Alice paid $1200 Airbnb (+300 net after her own $300 share)
    // Bob paid $480 train (+120 net)
    // Charlie owes -210, Diana owes -210
    const balances: MemberBalance[] = [
      { userId: "alice", name: "Alice", netBalance: 300 },
      { userId: "bob", name: "Bob", netBalance: 120 },
      { userId: "charlie", name: "Charlie", netBalance: -210 },
      { userId: "diana", name: "Diana", netBalance: -210 },
    ];

    const result = simplifyDebts(balances);
    expect(result.length).toBeLessThanOrEqual(3);

    // Sum of all payments should equal total creditor surplus (420)
    const totalPaid = result.reduce((sum, r) => sum + r.amount, 0);
    expect(totalPaid).toBeCloseTo(420, 1);
  });
});
