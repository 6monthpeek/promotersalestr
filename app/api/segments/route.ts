import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import Segment from "@/models/Segment";
import { createSegmentSchema } from "@/lib/validation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await db();
  const segments = await Segment.find({ active: true }).sort({ name: 1 }).lean();
  return NextResponse.json({ segments });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await db();
  const json = await req.json();
  const parsed = createSegmentSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const segment = await Segment.create({ ...parsed.data });
  return NextResponse.json({ id: segment._id });
}
