import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import User from "@/models/User";
import { hash as argonHash } from "@node-rs/argon2";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

const updateUserSchema = z.object({
  password: z.string().min(6).optional(),
  role: z.enum(["admin", "analyst"]).optional(),
  active: z.boolean().optional()
});

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await db();
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const json = await req.json();
  const parsed = updateUserSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const update: Record<string, unknown> = {};
  if (parsed.data.password) {
    update.passwordHash = await argonHash(parsed.data.password);
  }
  if (parsed.data.role) update.role = parsed.data.role;
  if (parsed.data.active !== undefined) update.active = parsed.data.active;
  const user = await User.findByIdAndUpdate(params.id, update, { new: true });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ user });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await db();
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await User.findByIdAndUpdate(params.id, { active: false });
  return NextResponse.json({ ok: true });
}


