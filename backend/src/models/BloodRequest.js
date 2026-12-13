import mongoose from "mongoose";
import { BLOOD_GROUPS } from "../utils/blood.js";

const requestSchema = new mongoose.Schema({
  patientName: { type: String, required: true, trim: true },
  hospital: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS },
  units: { type: Number, required: true, min: 1, max: 20 },
  urgency: { type: String, enum: ["Normal", "Urgent", "Critical"], default: "Normal" },
  status: { type: String, enum: ["Pending", "Approved", "Fulfilled", "Cancelled"], default: "Pending" },
  neededBy: { type: Date, required: true },
  notes: { type: String, maxlength: 500, default: "" }
}, { timestamps: true });

export default mongoose.model("BloodRequest", requestSchema);
