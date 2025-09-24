import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import Entry from "@/models/Entry";
import Slice from "@/models/Slice";
import { Types } from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await db();
  const { searchParams } = new URL(req.url);
  const sliceId = searchParams.get("sliceId");
  const match: Record<string, unknown> = {};
  if (sliceId) {
    match.sliceId = new Types.ObjectId(sliceId);
  }
  const totals = await Entry.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$section",
        adet: { $sum: "$adet" },
        ciro: { $sum: "$ciro" }
      }
    }
  ]);
  let slice = null;
  if (sliceId) {
    slice = await Slice.findById(sliceId).lean();
  }
  return NextResponse.json({ totals, slice });
}
