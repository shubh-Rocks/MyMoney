require("dotenv/config");

const { neonConfig } = require("@neondatabase/serverless");
const { PrismaNeon } = require("@prisma/adapter-neon");
const { PrismaClient } = require("@prisma/client");

const ws = require("ws");

neonConfig.webSocketConstructor = ws;



const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set.");
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting Database Seeding...");

  // Existing user ko email se find karo
  const user = await prisma.user.findUnique({
    where: {
      email: process.env.SEED_USER_EMAIL,
    },
  });

  if (!user) {
    throw new Error(`User not found. Make sure SEED_USER_EMAIL is correct.`);
  }

  console.log(`✅ Using user: ${user.email}`);

  // --------------------------------------------------
  // 1. BORROWERS
  // --------------------------------------------------

  const borrowersData = [
    {
      name: "Rahul Sharma",
      email: "rahul.seed@example.com",
      phone: "9000000001",
      city: "Delhi",
      state: "Delhi",
      pincode: "110001",
    },
    {
      name: "Amit Verma",
      email: "amit.seed@example.com",
      phone: "9000000002",
      city: "Noida",
      state: "Uttar Pradesh",
      pincode: "201301",
    },
    {
      name: "Priya Singh",
      email: "priya.seed@example.com",
      phone: "9000000003",
      city: "Lucknow",
      state: "Uttar Pradesh",
      pincode: "226001",
    },
    {
      name: "Rohit Kumar",
      email: "rohit.seed@example.com",
      phone: "9000000004",
      city: "Jaipur",
      state: "Rajasthan",
      pincode: "302001",
    },
    {
      name: "Neha Gupta",
      email: "neha.seed@example.com",
      phone: "9000000005",
      city: "Gurgaon",
      state: "Haryana",
      pincode: "122001",
    },
    {
      name: "Vikas Yadav",
      email: "vikas.seed@example.com",
      phone: "9000000006",
      city: "Kanpur",
      state: "Uttar Pradesh",
      pincode: "208001",
    },
    {
      name: "Anjali Mehta",
      email: "anjali.seed@example.com",
      phone: "9000000007",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
    },
    {
      name: "Sandeep Mishra",
      email: "sandeep.seed@example.com",
      phone: "9000000008",
      city: "Bhopal",
      state: "Madhya Pradesh",
      pincode: "462001",
    },
    {
      name: "Pooja Patel",
      email: "pooja.seed@example.com",
      phone: "9000000009",
      city: "Ahmedabad",
      state: "Gujarat",
      pincode: "380001",
    },
    {
      name: "Karan Malhotra",
      email: "karan.seed@example.com",
      phone: "9000000010",
      city: "Chandigarh",
      state: "Chandigarh",
      pincode: "160001",
    },
  ];

  const borrowers = [];

  for (const data of borrowersData) {
    const borrower = await prisma.borrower.upsert({
      where: {
        userId_email: {
          userId: user.id,
          email: data.email,
        },
      },
      update: {},
      create: {
        userId: user.id,
        ...data,
        isDeleted: false,
      },
    });

    borrowers.push(borrower);
  }

  console.log(`✅ ${borrowers.length} borrowers ready`);

  // --------------------------------------------------
  // 2. LOANS
  // --------------------------------------------------

  const today = new Date();

  const loans = [
    {
      borrowerIndex: 0,
      amount: 50000,
      paid: 15000,
      dueDays: 20,
      status: "PARTIALLY_PAID",
    },
    {
      borrowerIndex: 1,
      amount: 80000,
      paid: 20000,
      dueDays: 10,
      status: "PARTIALLY_PAID",
    },
    {
      borrowerIndex: 2,
      amount: 35000,
      paid: 35000,
      dueDays: -5,
      status: "PAID",
    },
    {
      borrowerIndex: 3,
      amount: 100000,
      paid: 30000,
      dueDays: -15,
      status: "OVERDUE",
    },
    {
      borrowerIndex: 4,
      amount: 45000,
      paid: 5000,
      dueDays: 7,
      status: "PARTIALLY_PAID",
    },
    {
      borrowerIndex: 5,
      amount: 70000,
      paid: 10000,
      dueDays: -8,
      status: "OVERDUE",
    },
    {
      borrowerIndex: 6,
      amount: 25000,
      paid: 0,
      dueDays: 30,
      status: "ACTIVE",
    },
    {
      borrowerIndex: 7,
      amount: 60000,
      paid: 25000,
      dueDays: 45,
      status: "PARTIALLY_PAID",
    },
    {
      borrowerIndex: 8,
      amount: 90000,
      paid: 40000,
      dueDays: 60,
      status: "PARTIALLY_PAID",
    },
    {
      borrowerIndex: 9,
      amount: 120000,
      paid: 0,
      dueDays: 90,
      status: "ACTIVE",
    },
  ];

  const createdLoans = [];

  for (let i = 0; i < loans.length; i++) {
    const data = loans[i];
    const borrower = borrowers[data.borrowerIndex];

    const lentDate = new Date(today);
    lentDate.setDate(today.getDate() - 120);

    const dueDate = new Date(today);
    dueDate.setDate(today.getDate() + data.dueDays);

    const remainingAmount = data.amount - data.paid;

    const loan = await prisma.loan.create({
      data: {
        userId: user.id,
        borrowerId: borrower.id,

        amount: data.amount,
        interestRate: 10,
        interestType: "SIMPLE",

        remainingAmount,
        totalPaid: data.paid,

        lentDate,
        dueDate,

        status: data.status,

        notes: "Seeded loan for AI cash-flow testing",

        isDeleted: false,
      },
    });

    createdLoans.push(loan);
  }

  console.log(`✅ ${createdLoans.length} loans created`);

  // --------------------------------------------------
  // 3. HISTORICAL PAYMENTS
  // --------------------------------------------------

  let paymentCount = 0;

  for (let i = 0; i < createdLoans.length; i++) {
    const loan = createdLoans[i];
    const loanData = loans[i];

    if (loanData.paid <= 0) continue;

    const paymentParts =
      loanData.paid >= 30000
        ? [loanData.paid * 0.35, loanData.paid * 0.35, loanData.paid * 0.3]
        : [loanData.paid * 0.6, loanData.paid * 0.4];

    for (let j = 0; j < paymentParts.length; j++) {
      const paymentDate = new Date(today);

      paymentDate.setDate(today.getDate() - (75 - i * 5 + j * 12));

      await prisma.loanPayment.create({
        data: {
          loanId: loan.id,
          userId: user.id,

          amount: Number(paymentParts[j].toFixed(2)),

          paymentDate,

          paymentMethod:
            j % 3 === 0 ? "UPI" : j % 3 === 1 ? "CASH" : "BANK_TRANSFER",

          referenceNumber: `SEED-${i + 1}-${j + 1}`,

          notes: "Seeded historical payment",
        },
      });

      paymentCount++;
    }
  }

  console.log(`✅ ${paymentCount} historical payments created`);

  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
