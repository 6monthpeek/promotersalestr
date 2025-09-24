import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { hash as argonHash } from "@node-rs/argon2";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const productSegments = [
  { name: "Kablolu Fare", code: "CNP_MOUSE_WIRED", section: "C&P" },
  { name: "Kablosuz Fare", code: "CNP_MOUSE_WLESS", section: "C&P" },
  { name: "MK Setleri", code: "CNP_MK", section: "C&P" },
  { name: "Gaming Fare", code: "GM_MOUSE", section: "GAMING" },
  { name: "Gaming Klavye", code: "GM_KB", section: "GAMING" },
  { name: "Gaming Kulaklik", code: "GM_HEADSET", section: "GAMING" }
] as const;

const marketShareSegments = [
  { name: "Gaming Kulaklik (3391)", code: "MS_HEADSET", section: "MARKET" },
  { name: "Gaming Klavye (3393)", code: "MS_KEYBOARD", section: "MARKET" },
  { name: "Gaming Fare (3392)", code: "MS_MOUSE", section: "MARKET" }
] as const;

async function seed() {
  const [dbMod, segmentMod, brandMod, userMod, colorsMod] = await Promise.all([
    import("@/lib/db"),
    import("@/models/Segment"),
    import("@/models/Brand"),
    import("@/models/User"),
    import("@/lib/colors")
  ]);
  const db = dbMod.default;
  const Segment = segmentMod.default;
  const Brand = brandMod.default;
  const User = userMod.default;
  const { DEFAULT_BRAND_COLORS } = colorsMod;

  await db();

  for (const seg of productSegments) {
    await Segment.updateOne(
      { code: seg.code },
      { $setOnInsert: { name: seg.name, section: seg.section, type: "product", active: true } },
      { upsert: true }
    );
  }

  for (const seg of marketShareSegments) {
    await Segment.updateOne(
      { code: seg.code },
      { $setOnInsert: { name: seg.name, section: seg.section, type: "market-share", active: true } },
      { upsert: true }
    );
  }

  const brandEntries = Object.entries(DEFAULT_BRAND_COLORS);
  for (const [name, color] of brandEntries) {
    await Brand.updateOne(
      { name },
      { $setOnInsert: { colorHex: color, defaultBrand: name.toUpperCase() === "LOGITECH", active: true } },
      { upsert: true }
    );
  }

  const adminUser = process.env.SEED_ADMIN_USERNAME || "admin";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "changeme";
  const existing = await User.findOne({ username: adminUser });
  if (!existing) {
    const passwordHash = await argonHash(adminPassword);
    await User.create({ username: adminUser, passwordHash, role: "admin" });
    console.log(`Admin kullanici olusturuldu: ${adminUser}`);
  } else {
    console.log("Admin kullanicisi mevcut");
  }

  console.log("Seed islemi tamamlandi");
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

