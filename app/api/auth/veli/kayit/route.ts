import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/db";
import { signToken } from "@/lib/auth";
import { rateLimit, ipKey } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const rl = rateLimit(ipKey(req, "veli-kayit"), 3, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Çok fazla kayıt denemesi. ${rl.retryAfter} saniye bekleyin.` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  try {
    const { firstName, lastName, parentRelation, phone, password } = await req.json();

    if (!firstName || !lastName || !parentRelation || !phone || !password) {
      return NextResponse.json({ error: "Tüm alanlar zorunludur." }, { status: 400 });
    }

    const phoneDigits = phone.replace(/[\s\-]/g, "");
    if (!/^\d{11}$/.test(phoneDigits) || phoneDigits[0] !== "0") {
      return NextResponse.json({ error: "Telefon 11 haneli ve 0 ile başlamalıdır." }, { status: 400 });
    }
    if (password.length < 6 || password.length > 128) {
      return NextResponse.json({ error: "Şifre 6-128 karakter arasında olmalıdır." }, { status: 400 });
    }

    const existingParent = await prisma.parent.findUnique({ where: { phone: phoneDigits } });
    if (existingParent) {
      return NextResponse.json({ error: "Bu telefon numarası zaten kayıtlı." }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const sessionToken = randomUUID();

    const parent = await prisma.parent.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        parentRelation,
        phone: phoneDigits,
        password: hashed,
        address: "",
        phoneVerified: true,
        kvkkAccepted: true,
        kvkkAcceptedAt: new Date(),
        sessionToken,
      },
    });

    const token = signToken({ id: parent.id, userType: "PARENT", sessionToken });
    return NextResponse.json({ token }, { status: 201 });
  } catch (e) {
    console.error("[veli/kayit]", e);
    return NextResponse.json({ error: "Sunucu hatası." }, { status: 500 });
  }
}
