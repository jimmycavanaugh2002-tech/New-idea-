import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

function monthsAgo(months: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() - months);
  return d;
}

async function main() {
  const email = "demo@vaultly.app";
  const passwordHash = await bcrypt.hash("vaultly-demo", 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      name: "Jimmy",
      plan: "FREE",
    },
  });

  // Clear any existing demo items so the seed is safe to re-run.
  await prisma.item.deleteMany({ where: { userId: user.id } });

  const truck = await prisma.item.create({
    data: {
      userId: user.id,
      name: "2025 GMC Sierra 1500",
      category: "VEHICLE",
      brand: "GMC",
      model: "Sierra 1500",
      serialNumber: "1GT49REY9SF123456",
      purchaseDate: monthsAgo(7),
      purchasePrice: 58940,
      retailer: "Palmen GMC",
      currentMileage: 18420,
      status: "ACTIVE",
      warranties: {
        create: [
          {
            provider: "GMC",
            coverageSummary: "Bumper-to-bumper new vehicle limited warranty.",
            exclusions: "Wear items (tires, wiper blades, brake pads) not covered.",
            claimInstructions: "Contact any GMC dealer with proof of purchase.",
            expirationDate: daysFromNow(41 * 30),
            source: "manual",
          },
        ],
      },
      tasks: {
        create: [
          {
            title: "Registration renewal",
            category: "REGISTRATION",
            dueDate: daysFromNow(7 * 30),
          },
          {
            title: "Oil service",
            category: "MAINTENANCE",
            dueMileage: 19600,
          },
          {
            title: "Tire rotation",
            category: "MAINTENANCE",
            dueMileage: 21900,
          },
          {
            title: "Recall: fuel pump control module",
            category: "RECALL",
            notes: "NHTSA recall — schedule service to reflash the control module.",
          },
        ],
      },
      timelineEvents: {
        create: [
          {
            kind: "purchased",
            title: "Purchased",
            occurredAt: monthsAgo(7),
          },
          {
            kind: "warranty_registered",
            title: "Warranty registered",
            occurredAt: monthsAgo(7),
          },
          {
            kind: "maintenance",
            title: "First oil change",
            description: "Performed at 5,200 miles.",
            occurredAt: monthsAgo(4),
          },
        ],
      },
    },
  });

  await prisma.item.create({
    data: {
      userId: user.id,
      name: "MacBook Pro 14\"",
      category: "ELECTRONICS",
      brand: "Apple",
      model: "MacBook Pro 14-inch M4",
      serialNumber: "C02XXXXXXXXX",
      purchaseDate: monthsAgo(5),
      purchasePrice: 2399,
      retailer: "Apple Store",
      status: "ACTIVE",
      warranties: {
        create: [
          {
            provider: "Apple",
            coverageSummary: "1 year limited hardware warranty + 90 days phone support.",
            expirationDate: daysFromNow(47),
            source: "manual",
          },
        ],
      },
      tasks: {
        create: [
          {
            title: "Back up before warranty expires",
            category: "OTHER",
            dueDate: daysFromNow(40),
          },
        ],
      },
      timelineEvents: {
        create: [
          { kind: "purchased", title: "Purchased", occurredAt: monthsAgo(5) },
          { kind: "warranty_registered", title: "Warranty registered", occurredAt: monthsAgo(5) },
        ],
      },
    },
  });

  await prisma.item.create({
    data: {
      userId: user.id,
      name: "Kitchen Refrigerator",
      category: "APPLIANCE",
      brand: "LG",
      model: "LRFVS3006S",
      purchaseDate: monthsAgo(22),
      purchasePrice: 2799,
      retailer: "Best Buy",
      status: "ACTIVE",
      tasks: {
        create: [
          {
            title: "Water filter replacement",
            category: "MAINTENANCE",
            dueDate: daysFromNow(-9),
            intervalDays: 180,
          },
        ],
      },
      timelineEvents: {
        create: [{ kind: "purchased", title: "Purchased", occurredAt: monthsAgo(22) }],
      },
    },
  });

  console.log(`Seeded demo user ${email} (password: vaultly-demo) with 3 items.`);
  console.log(`Truck id: ${truck.id}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
