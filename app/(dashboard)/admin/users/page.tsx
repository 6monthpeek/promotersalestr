import db from "@/lib/db";
import User from "@/models/User";
import UserManager from "@/components/forms/UserManager";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Types } from "mongoose";

type UserLean = {
  _id: Types.ObjectId;
  username: string;
  role: "admin" | "analyst";
  active: boolean;
  createdAt?: Date;
};

export default async function UsersPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "admin") {
    redirect("/dashboard");
  }
  await db();
  const users = (await User.find().sort({ createdAt: -1 }).lean()) as UserLean[];
  const data = users.map((user) => ({
    id: user._id.toString(),
    username: user.username,
    role: user.role,
    active: user.active,
    createdAt: (user.createdAt ?? new Date()).toISOString()
  }));
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Kullanıcılar</h1>
        <p className="text-sm text-slate-400">Admin yeni kullanıcı oluşturabilir.</p>
      </header>
      <UserManager users={data} />
    </div>
  );
}
