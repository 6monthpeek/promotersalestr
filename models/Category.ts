import { Schema, model, models, Types } from "mongoose";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    section: { type: String, enum: ["C&P", "GAMING"], required: true },
    segmentId: { type: Types.ObjectId, ref: "Segment", required: true },
    malKodu: { type: String, required: true, unique: true },
    notes: { type: String },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

CategorySchema.index({ segmentId: 1, malKodu: 1 }, { unique: true });

export default models.Category || model("Category", CategorySchema);

