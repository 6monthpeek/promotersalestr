import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import MarketShareEntry from "@/models/MarketShareEntry";
import Slice from "@/models/Slice";
import { Types } from "mongoose";
import { marketSharePayloadSchema } from "@/lib/validation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(_: NextRequest, { params }: { params: { sliceId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await db();
  const slice = await Slice.findById(params.sliceId).lean();
  if (!slice) {
    return NextResponse.json({ error: "Slice not found" }, { status: 404 });
  }
  const entries = await MarketShareEntry.find({ sliceId: params.sliceId })
    .populate("segmentId")
    .populate("brandId")
    .lean();
  return NextResponse.json({ slice, entries });
}

export async function PUT(req: NextRequest, { params }: { params: { sliceId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await db();
  const payload = await req.json();
  const parsed = marketSharePayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const slice = await Slice.findById(params.sliceId).lean();
  if (!slice) {
    return NextResponse.json({ error: "Slice not found" }, { status: 404 });
  }
  const sliceId = new Types.ObjectId(params.sliceId);
  const ops = parsed.data.entries.map((entry) => ({
    updateOne: {
      filter: {
        sliceId,
        segmentId: new Types.ObjectId(entry.segmentId),
        brandId: new Types.ObjectId(entry.brandId)
      },
      update: {
        $set: {
          adet: entry.adet,
          ciro: entry.ciro
        }
      },
      upsert: true
    }
  }));
  await MarketShareEntry.bulkWrite(ops);
  return NextResponse.json({ ok: true });
}
