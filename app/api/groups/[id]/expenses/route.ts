import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateSplitAmounts } from "@/lib/ledger/calculations";
import { z } from "zod";

const createExpenseSchema = z.object({
  title: z.string().min(2),
  amount: z.number().positive(),
  category: z.string().default("food"),
  payerId: z.string(),
  splitMode: z.enum(["EQUAL", "EXACT", "PERCENTAGE", "SHARES"]).default("EQUAL"),
  participantIds: z.array(z.string()).min(1),
  customValues: z.record(z.string(), z.number()).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const data = createExpenseSchema.parse(body);

    const splitAmounts = calculateSplitAmounts(
      data.amount,
      data.participantIds,
      data.splitMode,
      data.customValues
    );

    const expense = await prisma.$transaction(async (tx) => {
      const exp = await tx.expense.create({
        data: {
          groupId: params.id,
          title: data.title,
          amount: data.amount,
          category: data.category,
          payerId: data.payerId,
          splitMode: data.splitMode,
          splits: {
            create: splitAmounts.map((s) => ({
              userId: s.userId,
              amount: s.amount,
              share: s.share,
            })),
          },
        },
        include: {
          payer: true,
          splits: { include: { user: true } },
        },
      });

      return exp;
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
