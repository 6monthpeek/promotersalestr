import db from "@/lib/db";
import Category from "@/models/Category";
import Segment from "@/models/Segment";
import CategoryManager from "@/components/forms/CategoryManager";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Types } from "mongoose";

type CategoryLean = {
  _id: Types.ObjectId;
  name: string;
  section: "C&P" | "GAMING";
  segmentId: {
    _id: Types.ObjectId;
    name: string;
    section: "C&P" | "GAMING" | "MARKET";
  };
  malKodu: string;
  active: boolean;
};

type SegmentLean = {
  _id: Types.ObjectId;
  name: string;
  section: "C&P" | "GAMING" | "MARKET";
};

export default async function CategoriesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    redirect("/dashboard");
  }
  await db();
  const categories = (await Category.find()
    .populate<{ segmentId: SegmentLean }>("segmentId")
    .sort({ section: 1, name: 1 })
    .lean()) as CategoryLean[];
  const segments = (await Segment.find({ type: "product", active: true })
    .sort({ name: 1 })
    .lean()) as SegmentLean[];
  const data = {
    categories: categories.map((category) => ({
      id: category._id.toString(),
      name: category.name,
      section: category.section,
      segmentId: category.segmentId._id.toString(),
      segmentName: category.segmentId.name,
      malKodu: category.malKodu,
      active: category.active
    })),
    segments: segments.map((segment) => ({
      id: segment._id.toString(),
      name: segment.name,
      section: segment.section
    }))
  } as const;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Kategoriler</h1>
        <p className="text-sm text-slate-400">Mal kodu ve segment yönetimi.</p>
      </header>
      <CategoryManager categories={data.categories} segments={data.segments} />
    </div>
  );
}
