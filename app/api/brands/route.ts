import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import Brand from "@/models/Brand";
import { createBrandSchema } from "@/lib/validation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await db();
  const brands = await Brand.find({ active: true }).sort({ defaultBrand: -1, name: 1 }).lean();
  return NextResponse.json({ brands });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await db();
  const json = await req.json();
  const parsed = createBrandSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const brand = await Brand.create({ ...parsed.data });
  return NextResponse.json({ id: brand._id });
}
