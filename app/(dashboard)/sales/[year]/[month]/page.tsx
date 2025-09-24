import db from "@/lib/db";
import Period from "@/models/Period";
import Slice from "@/models/Slice";
import Category from "@/models/Category";
import Segment from "@/models/Segment";
import Brand from "@/models/Brand";
import SalesWorkspace from "@/components/sales/SalesWorkspace";
import { notFound } from "next/navigation";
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
  type: "weekly_cumulative" | "monthly_total";
  start: Date;
  end: Date;
};

type SegmentLean = {
  _id: Types.ObjectId;
  name: string;
  section: "C&P" | "GAMING" | "MARKET";
};

type CategoryLean = {
  _id: Types.ObjectId;
  name: string;
  section: "C&P" | "GAMING";
  segmentId: SegmentLean;
  malKodu: string;
};

type BrandLean = {
  _id: Types.ObjectId;
  name: string;
  colorHex: string;
};

export default async function SalesMonthPage({ params }: { params: { year: string; month: string } }) {
  const year = Number(params.year);
  const month = Number(params.month);
  await db();
  const period = (await Period.findOne({ year, month }).lean()) as PeriodLean | null;
  if (!period) {
    notFound();
  }
  const slices = (await Slice.find({ periodId: period._id }).sort({ order: 1 }).lean()) as SliceLean[];
  const categories = (await Category.find({ active: true })
    .populate<{ segmentId: SegmentLean }>("segmentId")
    .sort({ section: 1, name: 1 })
    .lean()) as CategoryLean[];
  const segments = (await Segment.find({ active: true, type: "product" }).sort({ name: 1 }).lean()) as SegmentLean[];
  const brands = (await Brand.find({ active: true }).sort({ defaultBrand: -1, name: 1 }).lean()) as BrandLean[];
  const serialized = {
    period: {
      id: period._id.toString(),
      label: period.label,
      year: period.year,
      month: period.month
    },
    slices: slices.map((slice) => ({
      id: slice._id.toString(),
      label: slice.label,
      order: slice.order,
      type: slice.type,
      start: slice.start.toISOString(),
      end: slice.end.toISOString()
    })),
    categories: categories.map((category) => ({
      id: category._id.toString(),
      name: category.name,
      section: category.section,
      segmentId: category.segmentId._id.toString(),
      segmentName: category.segmentId.name,
      malKodu: category.malKodu
    })),
    segments: segments.map((segment) => ({
      id: segment._id.toString(),
      name: segment.name,
      section: segment.section
    })),
    brands: brands.map((brand) => ({
      id: brand._id.toString(),
      name: brand.name,
      colorHex: brand.colorHex
    }))
  } as const;

  return <SalesWorkspace data={serialized} />;
}
