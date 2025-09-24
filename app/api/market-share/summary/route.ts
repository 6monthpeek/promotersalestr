import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import MarketShareEntry from "@/models/MarketShareEntry";
import Brand from "@/models/Brand";
import Segment from "@/models/Segment";
import { Types } from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

type BrandLean = {
  _id: Types.ObjectId;
  name: string;
  colorHex: string;
};

type SegmentLean = {
  _id: Types.ObjectId;
  name: string;
};

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await db();
  const { searchParams } = new URL(req.url);
  const sliceId = searchParams.get("sliceId");
  if (!sliceId) {
    return NextResponse.json({ error: "sliceId required" }, { status: 400 });
  }
  const match = { sliceId: new Types.ObjectId(sliceId) };
  const grouped = await MarketShareEntry.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          brandId: "$brandId",
          segmentId: "$segmentId"
        },
        adet: { $sum: "$adet" },
        ciro: { $sum: "$ciro" }
      }
    }
  ]);

  const brandIds = [...new Set(grouped.map((g) => g._id.brandId.toString()))];
  const segmentIds = [...new Set(grouped.map((g) => g._id.segmentId.toString()))];
  const brands = (await Brand.find({ _id: { $in: brandIds } }).lean()) as BrandLean[];
  const segments = (await Segment.find({ _id: { $in: segmentIds } }).lean()) as SegmentLean[];
  const totalsByBrand: Record<string, { adet: number; ciro: number }> = {};
  const totalsBySegment: Record<string, { adet: number; ciro: number }> = {};

  let grandAdet = 0;
  let grandCiro = 0;
  for (const row of grouped) {
    const brandKey = row._id.brandId.toString();
    const segmentKey = row._id.segmentId.toString();
    totalsByBrand[brandKey] = totalsByBrand[brandKey] || { adet: 0, ciro: 0 };
    totalsByBrand[brandKey].adet += row.adet;
    totalsByBrand[brandKey].ciro += row.ciro;
    totalsBySegment[segmentKey] = totalsBySegment[segmentKey] || { adet: 0, ciro: 0 };
    totalsBySegment[segmentKey].adet += row.adet;
    totalsBySegment[segmentKey].ciro += row.ciro;
    grandAdet += row.adet;
    grandCiro += row.ciro;
  }

  const brandSummaries = brands.map((brand) => {
    const totals = totalsByBrand[brand._id.toString()] || { adet: 0, ciro: 0 };
    return {
      brand,
      totals,
      adetShare: grandAdet ? totals.adet / grandAdet : 0,
      ciroShare: grandCiro ? totals.ciro / grandCiro : 0
    };
  });

  return NextResponse.json({
    brandSummaries,
    segments,
    totalsBySegment,
    grand: { adet: grandAdet, ciro: grandCiro }
  });
}
