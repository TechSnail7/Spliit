import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createGroupSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  category: z.string().default("trip"),
  currency: z.string().default("USD"),
  ownerId: z.string(),
  memberIds: z.array(z.string()).min(1),
});

export async function GET() {
  try {
    const groups = await prisma.group.findMany({
      include: {
        members: {
          include: {
            user: true,
          },
        },
        expenses: {
          select: { amount: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = groups.map((g) => ({
      id: g.id,
      name: g.name,
      description: g.description,
      category: g.category,
      currency: g.currency,
      memberCount: g.members.length,
      members: g.members.map((m) => ({
        id: m.user.id,
        name: m.user.name,
        avatarUrl: m.user.avatarUrl,
        role: m.role,
      })),
      totalSpend: g.expenses.reduce((acc, e) => acc + e.amount, 0),
      createdAt: g.createdAt,
    }));

    return NextResponse.json(formatted);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = createGroupSchema.parse(body);

    const group = await prisma.group.create({
      data: {
        name: data.name,
        description: data.description,
        category: data.category,
        currency: data.currency,
        members: {
          create: [
            { userId: data.ownerId, role: "owner" },
            ...data.memberIds
              .filter((id) => id !== data.ownerId)
              .map((id) => ({ userId: id, role: "member" })),
          ],
        },
      },
      include: {
        members: { include: { user: true } },
      },
    });

    return NextResponse.json(group, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
