import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const settleSchema = z.object({
  payerId: z.string(),
  payeeId: z.string(),
  amount: z.number().positive(),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const data = settleSchema.parse(body);

    const settlement = await prisma.settlement.create({
      data: {
        groupId: params.id,
        payerId: data.payerId,
        payeeId: data.payeeId,
        amount: data.amount,
      },
      include: {
        payer: true,
        payee: true,
      },
    });

    return NextResponse.json(settlement, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
