import { Schema, model, models } from "mongoose";

const BrandSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    colorHex: { type: String, required: true },
    defaultBrand: { type: Boolean, default: false },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default models.Brand || model("Brand", BrandSchema);

