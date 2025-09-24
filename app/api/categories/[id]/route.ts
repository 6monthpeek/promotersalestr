import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import Category from "@/models/Category";
import { createCategorySchema } from "@/lib/validation";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const updateCategorySchema = createCategorySchema.partial().extend({
  active: z.boolean().optional()
});

async function ensureAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    throw new Error("Forbidden");
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await db();
  try {
    await ensureAdmin();
  } catch (err) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const json = await req.json();
  const parsed = updateCategorySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const category = await Category.findByIdAndUpdate(params.id, parsed.data, { new: true });
  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }
  return NextResponse.json({ category });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await db();
  try {
    await ensureAdmin();
  } catch (err) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await Category.findByIdAndUpdate(params.id, { active: false });
  return NextResponse.json({ ok: true });
}
