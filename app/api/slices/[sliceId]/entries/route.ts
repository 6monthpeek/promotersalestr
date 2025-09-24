import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import Entry from "@/models/Entry";
import Slice from "@/models/Slice";
import { Types } from "mongoose";
import { entryUpsertSchema } from "@/lib/validation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

type SliceLean = {
  _id: Types.ObjectId;
  periodId: Types.ObjectId;
};

export async function GET(_: NextRequest, { params }: { params: { sliceId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await db();
  const slice = (await Slice.findById(params.sliceId).lean()) as SliceLean | null;
  if (!slice) {
    return NextResponse.json({ error: "Slice not found" }, { status: 404 });
  }
  const entries = await Entry.find({ sliceId: new Types.ObjectId(params.sliceId) })
    .populate("categoryId")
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
  const json = await req.json();
  const parsed = entryUpsertSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const slice = (await Slice.findById(params.sliceId).lean()) as SliceLean | null;
  if (!slice) {
    return NextResponse.json({ error: "Slice not found" }, { status: 404 });
  }
  const sliceId = new Types.ObjectId(params.sliceId);
  const ops = parsed.data.entries.map((entry) => {
    const categoryId = new Types.ObjectId(entry.categoryId);
    const brandId = new Types.ObjectId(entry.brandId);
    const segmentId = new Types.ObjectId(entry.segmentId);
    return {
      updateOne: {
        filter: {
          sliceId,
          categoryId,
          brandId
        },
        update: {
          $set: {
            periodId: slice.periodId,
            segmentId,
            section: entry.section,
            adet: entry.adet,
            ciro: entry.ciro
          }
        },
        upsert: true
      }
    };
  });
  await Entry.bulkWrite(ops);
  return NextResponse.json({ ok: true });
}
