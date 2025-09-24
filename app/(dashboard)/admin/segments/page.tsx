import db from "@/lib/db";
import Segment from "@/models/Segment";
import SegmentManager from "@/components/forms/SegmentManager";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Types } from "mongoose";

type SegmentLean = {
  _id: Types.ObjectId;
  name: string;
  code: string;
  section: "C&P" | "GAMING" | "MARKET";
  type: "product" | "market-share";
};

export default async function SegmentsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    redirect("/dashboard");
  }
  await db();
  const segments = (await Segment.find().sort({ type: 1, section: 1, name: 1 }).lean()) as SegmentLean[];
  const data = segments.map((segment) => ({
    id: segment._id.toString(),
    name: segment.name,
    code: segment.code,
    section: segment.section,
    type: segment.type
  }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Segmentler</h1>
        <p className="text-sm text-slate-400">Ürün ve pazar payı segmentlerini yönetin.</p>
      </header>
      <SegmentManager segments={data} />
    </div>
  );
}
