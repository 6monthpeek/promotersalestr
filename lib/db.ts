import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string;
if (!MONGODB_URI) throw new Error("MONGODB_URI missing");

let conn: typeof mongoose | null = null;
export default async function db() {
  if (conn) return conn;
  conn = await mongoose.connect(MONGODB_URI);
  return conn;
}