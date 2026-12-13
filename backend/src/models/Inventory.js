import mongoose from "mongoose";
import { BLOOD_GROUPS } from "../utils/blood.js";

const inventorySchema = new mongoose.Schema({
  bloodGroup: { type: String, required: true, unique: true, enum: BLOOD_GROUPS },
  units: { type: Number, required: true, min: 0, default: 0 },
  lowStockThreshold: { type: Number, min: 0, default: 5 },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model("Inventory", inventorySchema);
