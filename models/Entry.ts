import { Schema, model, models, Types } from "mongoose";

const EntrySchema = new Schema(
  {
    periodId: { type: Types.ObjectId, ref: "Period", required: true },
    sliceId: { type: Types.ObjectId, ref: "Slice", required: true },
    categoryId: { type: Types.ObjectId, ref: "Category", required: true },
    segmentId: { type: Types.ObjectId, ref: "Segment", required: true },
    section: { type: String, enum: ["C&P", "GAMING"], required: true },
    brandId: { type: Types.ObjectId, ref: "Brand", required: true },
    adet: { type: Number, min: 0, required: true },
    ciro: { type: Number, min: 0, required: true }
  },
  { timestamps: true }
);

EntrySchema.index({ sliceId: 1, categoryId: 1, brandId: 1 }, { unique: true });

export default models.Entry || model("Entry", EntrySchema);

