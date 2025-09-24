import { Schema, model, models } from "mongoose";

const SegmentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true },
    type: { type: String, enum: ["product", "market-share"], default: "product" },
    section: { type: String, enum: ["C&P", "GAMING", "MARKET"], required: true },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default models.Segment || model("Segment", SegmentSchema);

