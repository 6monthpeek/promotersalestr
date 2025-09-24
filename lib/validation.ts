import { z } from "zod";

export const idSchema = z.string().min(1);

export const createUserSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
  role: z.enum(["admin", "analyst"]).default("analyst")
});

export const createCategorySchema = z.object({
  name: z.string().min(1),
  section: z.enum(["C&P", "GAMING"]),
  segmentId: z.string().min(1),
  malKodu: z.string().min(1),
  notes: z.string().optional()
});

export const createSegmentSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(2).toUpperCase(),
  type: z.enum(["product", "market-share"]),
  section: z.enum(["C&P", "GAMING", "MARKET"])
});

export const createBrandSchema = z.object({
  name: z.string().min(1),
  colorHex: z.string().regex(/^#([0-9A-Fa-f]{6})$/)
});

export const marketSharePayloadSchema = z.object({
  entries: z.array(z.object({
    segmentId: z.string().min(1),
    brandId: z.string().min(1),
    adet: z.number().min(0),
    ciro: z.number().min(0)
  }))
});

export const entryUpsertSchema = z.object({
  entries: z.array(z.object({
    categoryId: z.string().min(1),
    segmentId: z.string().min(1),
    section: z.enum(["C&P", "GAMING"]),
    brandId: z.string().min(1),
    adet: z.number().min(0),
    ciro: z.number().min(0)
  }))
});

