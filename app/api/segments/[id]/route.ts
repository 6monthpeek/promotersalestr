import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import Segment from "@/models/Segment";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const updateSegmentSchema = z.object({
  name: z.string().min(1).optional(),
  code: z.string().min(2).optional(),
  type: z.enum(["product", "market-share"]).optional(),
  section: z.enum(["C&P", "GAMING", "MARKET"]).optional(),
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
  const parsed = updateSegmentSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const segment = await Segment.findByIdAndUpdate(params.id, parsed.data, { new: true });
  if (!segment) {
    return NextResponse.json({ error: "Segment not found" }, { status: 404 });
  }
  return NextResponse.json({ segment });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await db();
  try {
    await ensureAdmin();
  } catch (err) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await Segment.findByIdAndUpdate(params.id, { active: false });
  return NextResponse.json({ ok: true });
}
