import db from "@/lib/db";
import Period from "@/models/Period";
import Slice from "@/models/Slice";
import Segment from "@/models/Segment";
import Brand from "@/models/Brand";
import MarketShareWorkspace from "@/components/market-share/MarketShareWorkspace";
import { Types } from "mongoose";

type PeriodLean = {
  _id: Types.ObjectId;
  label: string;
  year: number;
  month: number;
};

type SliceLean = {
  _id: Types.ObjectId;
  label: string;
  order: number;
  type: string;
  start: Date;
  end: Date;
};

type SegmentLean = {
  _id: Types.ObjectId;
  name: string;
};

type BrandLean = {
  _id: Types.ObjectId;
  name: string;
  colorHex: string;
};

export default async function MarketSharePage() {
  await db();
  const periods = (await Period.find().sort({ year: -1, month: -1 }).lean()) as PeriodLean[];
  const firstPeriod = periods[0] ?? null;
  const slices = firstPeriod
    ? ((await Slice.find({ periodId: firstPeriod._id }).sort({ order: 1 }).lean()) as SliceLean[])
    : [];
  const segments = (await Segment.find({ type: "market-share", active: true })
    .sort({ name: 1 })
    .lean()) as SegmentLean[];
  const brands = (await Brand.find({ active: true }).sort({ defaultBrand: -1, name: 1 }).lean()) as BrandLean[];

  const data = {
    periods: periods.map((period) => ({
      id: period._id.toString(),
      label: period.label,
      year: period.year,
      month: period.month
    })),
    slices: slices.map((slice) => ({
      id: slice._id.toString(),
      label: slice.label,
      order: slice.order,
      type: slice.type,
      start: slice.start.toISOString(),
      end: slice.end.toISOString()
    })),
    segments: segments.map((segment) => ({
      id: segment._id.toString(),
      name: segment.name
    })),
    brands: brands.map((brand) => ({
      id: brand._id.toString(),
      name: brand.name,
      colorHex: brand.colorHex
    }))
  } as const;

  return <MarketShareWorkspace data={data} />;
}
