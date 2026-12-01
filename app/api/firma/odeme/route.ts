import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = requireAuth(req, ["FIRM"]);
  if (!user) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  let where: any = { firmId: user.id };

  if (status === "OVERDUE") {
    where = {
      firmId: user.id,
      status: "PENDING",
      dueDate: { lt: new Date() },
    };
  } else if (status) {
    where = {
      firmId: user.id,
      status: status as "PENDING" | "SUBMITTED" | "APPROVED",
    };
  }

  const payments = await prisma.payment.findMany({
    where,
    include: {
      student: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          parent: { select: { id: true, firstName: true, lastName: true, phone: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(payments);
}

export async function POST(req: NextRequest) {
  const user = requireAuth(req, ["FIRM"]);
  if (!user) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });

  const { studentId, amount, paidDate, method } = await req.json();

  if (!studentId || !amount || !paidDate || !method) {
    return NextResponse.json({ error: "Öğrenci, tutar, tarih ve yöntem zorunludur." }, { status: 400 });
  }

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return NextResponse.json({ error: "Geçerli bir tutar girin." }, { status: 400 });
  }

  const student = await prisma.student.findFirst({
    where: { id: studentId, firmId: user.id, status: "ACTIVE" },
    select: { id: true },
  });
  if (!student) return NextResponse.json({ error: "Öğrenci bulunamadı." }, { status: 404 });

  const payment = await prisma.payment.create({
    data: {
      studentId: student.id,
      firmId: user.id,
      amount: parsedAmount,
      dueDate: new Date(paidDate),
      paidDate: new Date(paidDate),
      method,
      status: "APPROVED",
    },
  });

  return NextResponse.json(payment, { status: 201 });
}
