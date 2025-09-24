import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import User from "@/models/User";
import { createUserSchema } from "@/lib/validation";
import { hash as argonHash } from "@node-rs/argon2";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  await db();
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const users = await User.find().select("username role active createdAt").lean();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  await db();
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const json = await req.json();
  const parsed = createUserSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const passwordHash = await argonHash(parsed.data.password);
  const user = await User.create({
    username: parsed.data.username,
    passwordHash,
    role: parsed.data.role
  });
  return NextResponse.json({ id: user._id });
}


