import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Spliit database...");

  // Clean existing tables
  await prisma.settlement.deleteMany();
  await prisma.expenseSplit.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.groupMember.deleteMany();
  await prisma.group.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Demo Users
  const alice = await prisma.user.create({
    data: {
      name: "Alice Chen",
      email: "alice@example.com",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: "Bob Martinez",
      email: "bob@example.com",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    },
  });

  const charlie = await prisma.user.create({
    data: {
      name: "Charlie Kim",
      email: "charlie@example.com",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    },
  });

  const diana = await prisma.user.create({
    data: {
      name: "Diana Ross",
      email: "diana@example.com",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    },
  });

  // 2. Create Groups
  const tokyoTrip = await prisma.group.create({
    data: {
      name: "Tokyo Trip 2026 🇯🇵",
      description: "Shinkansen, sushi, Akihabara & Mt. Fuji trip",
      category: "trip",
      currency: "USD",
      members: {
        create: [
          { userId: alice.id, role: "owner" },
          { userId: bob.id, role: "member" },
          { userId: charlie.id, role: "member" },
          { userId: diana.id, role: "member" },
        ],
      },
    },
  });

  const apartment = await prisma.group.create({
    data: {
      name: "Apartment 4B Roommates 🏠",
      description: "Monthly utilities, groceries, and internet bills",
      category: "home",
      currency: "USD",
      members: {
        create: [
          { userId: alice.id, role: "owner" },
          { userId: bob.id, role: "member" },
        ],
      },
    },
  });

  // 3. Create Expenses for Tokyo Trip
  // Expense 1: Airbnb Booking paid by Alice ($1200 split equally across 4 people = $300 each)
  await prisma.expense.create({
    data: {
      groupId: tokyoTrip.id,
      title: "Shibuya Loft Airbnb (5 Nights)",
      amount: 1200.0,
      category: "lodging",
      payerId: alice.id,
      splitMode: "EQUAL",
      splits: {
        create: [
          { userId: alice.id, amount: 300.0 },
          { userId: bob.id, amount: 300.0 },
          { userId: charlie.id, amount: 300.0 },
          { userId: diana.id, amount: 300.0 },
        ],
      },
    },
  });

  // Expense 2: Shinkansen Bullet Train paid by Bob ($480 split equally = $120 each)
  await prisma.expense.create({
    data: {
      groupId: tokyoTrip.id,
      title: "Shinkansen Tickets to Kyoto",
      amount: 480.0,
      category: "travel",
      payerId: bob.id,
      splitMode: "EQUAL",
      splits: {
        create: [
          { userId: alice.id, amount: 120.0 },
          { userId: bob.id, amount: 120.0 },
          { userId: charlie.id, amount: 120.0 },
          { userId: diana.id, amount: 120.0 },
        ],
      },
    },
  });

  // Expense 3: Wagyu Omakase Dinner paid by Charlie ($320 split equally = $80 each)
  await prisma.expense.create({
    data: {
      groupId: tokyoTrip.id,
      title: "Ginza Wagyu Omakase Dinner",
      amount: 320.0,
      category: "food",
      payerId: charlie.id,
      splitMode: "EQUAL",
      splits: {
        create: [
          { userId: alice.id, amount: 80.0 },
          { userId: bob.id, amount: 80.0 },
          { userId: charlie.id, amount: 80.0 },
          { userId: diana.id, amount: 80.0 },
        ],
      },
    },
  });

  // 4. Create Apartment Expenses
  await prisma.expense.create({
    data: {
      groupId: apartment.id,
      title: "High-Speed Fiber Internet",
      amount: 89.98,
      category: "utilities",
      payerId: alice.id,
      splitMode: "EQUAL",
      splits: {
        create: [
          { userId: alice.id, amount: 44.99 },
          { userId: bob.id, amount: 44.99 },
        ],
      },
    },
  });

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
