import db from "@/lib/db";
import Brand from "@/models/Brand";
import BrandManager from "@/components/forms/BrandManager";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Types } from "mongoose";

type BrandLean = {
  _id: Types.ObjectId;
  name: string;
  colorHex: string;
  active: boolean;
  defaultBrand: boolean;
};

export default async function BrandsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    redirect("/dashboard");
  }
  await db();
  const brands = (await Brand.find({}).sort({ defaultBrand: -1, name: 1 }).lean()) as BrandLean[];
  const data = brands.map((brand) => ({
    id: brand._id.toString(),
    name: brand.name,
    colorHex: brand.colorHex,
    active: brand.active
  }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Markalar</h1>
        <p className="text-sm text-slate-400">Rakip marka listesi ve renkleri.</p>
      </header>
      <BrandManager brands={data} />
    </div>
  );
}
