import { Schema, model, models } from "mongoose";

const PeriodSchema = new Schema(
  {
    year: { type: Number, required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    label: { type: String, required: true },
    description: { type: String },
    locked: { type: Boolean, default: false }
  },
  { timestamps: true }
);

PeriodSchema.index({ year: 1, month: 1 }, { unique: true });

export default models.Period || model("Period", PeriodSchema);

