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
        members: {
          include: { user: true },
        },
        expenses: {
          include: {
            payer: true,
            splits: { include: { user: true } },
          },
          orderBy: { date: "desc" },
        },
        settlements: {
          include: {
            payer: true,
            payee: true,
          },
          orderBy: { date: "desc" },
        },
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

    const expenseRecords = group.expenses.map((e) => ({
      id: e.id,
      amount: e.amount,
      payerId: e.payerId,
      category: e.category,
      splits: e.splits.map((s) => ({
        userId: s.userId,
        amount: s.amount,
      })),
    }));

    const settlementRecords = group.settlements.map((s) => ({
      payerId: s.payerId,
      payeeId: s.payeeId,
      amount: s.amount,
    }));

    const ledger = computeGroupLedger(membersInfo, expenseRecords, settlementRecords);
    const minimalSettlements = simplifyDebts(ledger.memberBalances);

    return NextResponse.json({
      group: {
        id: group.id,
        name: group.name,
        description: group.description,
        category: group.category,
        currency: group.currency,
        members: group.members.map((m) => ({
          userId: m.user.id,
          name: m.user.name,
          email: m.user.email,
          avatarUrl: m.user.avatarUrl,
          role: m.role,
        })),
      },
      ledger,
      minimalSettlements,
      expenses: group.expenses,
      settlements: group.settlements,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
