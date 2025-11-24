import mongoose from "mongoose";
import hashPassword from "../middlewares/hashPassword.js";
const userSchema = new mongoose.Schema(
  {
    displayName: { type: String },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true, collection: "users" }
);

userSchema.pre("save", hashPassword);

const User = mongoose.model("User", userSchema);
export default User;
