import { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "analyst"], default: "analyst" },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default models.User || model("User", UserSchema);

