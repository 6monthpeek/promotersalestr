import { Schema, model, models, Types } from "mongoose";

const MarketShareEntrySchema = new Schema(
  {
    sliceId: { type: Types.ObjectId, ref: "Slice", required: true },
    segmentId: { type: Types.ObjectId, ref: "Segment", required: true },
    brandId: { type: Types.ObjectId, ref: "Brand", required: true },
    adet: { type: Number, min: 0, required: true },
    ciro: { type: Number, min: 0, required: true }
  },
  { timestamps: true }
);

MarketShareEntrySchema.index({ sliceId: 1, segmentId: 1, brandId: 1 }, { unique: true });

export default models.MarketShareEntry || model("MarketShareEntry", MarketShareEntrySchema);

