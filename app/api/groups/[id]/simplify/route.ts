import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeGroupLedger } from "@/lib/ledger/calculations";
import { simplifyDebts } from "@/lib/algorithm/simplifyDebts";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const group = await prisma.group.findUnique({
      where: { id: params.id },
      include: {
        members: { include: { user: true } },
        expenses: { include: { splits: true } },
        settlements: true,
      },
    });

    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const membersInfo = group.members.map((m) => ({
      userId: m.user.id,
      name: m.user.name,
      avatarUrl: m.user.avatarUrl || undefined,
    }));

    const ledger = computeGroupLedger(
      membersInfo,
      group.expenses.map((e) => ({
        id: e.id,
        amount: e.amount,
        payerId: e.payerId,
        category: e.category,
        splits: e.splits,
      })),
      group.settlements
    );

    const minimalSettlements = simplifyDebts(ledger.memberBalances);

    return NextResponse.json({
      groupId: group.id,
      originalBalances: ledger.memberBalances,
      minimalSettlements,
      settlementCount: minimalSettlements.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
