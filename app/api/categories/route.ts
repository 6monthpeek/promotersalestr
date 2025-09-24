import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import Category from "@/models/Category";
import Segment from "@/models/Segment";
import { createCategorySchema } from "@/lib/validation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await db();
  const categories = await Category.find().populate("segmentId").sort({ section: 1, name: 1 }).lean();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await db();
  const json = await req.json();
  const parsed = createCategorySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const segment = await Segment.findById(parsed.data.segmentId);
  if (!segment) {
    return NextResponse.json({ error: "Segment not found" }, { status: 404 });
  }
  const category = await Category.create({
    name: parsed.data.name,
    section: parsed.data.section,
    segmentId: segment._id,
    malKodu: parsed.data.malKodu,
    notes: parsed.data.notes
  });
  return NextResponse.json({ id: category._id });
}
