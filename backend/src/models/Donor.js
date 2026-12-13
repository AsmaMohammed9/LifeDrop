import mongoose from "mongoose";
import { BLOOD_GROUPS } from "../utils/blood.js";

const donorSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  age: { type: Number, required: true, min: 18, max: 65 },
  bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS },
  phone: { type: String, required: true, trim: true },
  gender: { type: String, enum: ["Female", "Male", "Prefer not to say"], default: "Prefer not to say" },
  consentToContact: { type: Boolean, default: false },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", required: true },
  city: { type: String, required: true, trim: true },
  available: { type: Boolean, default: true },
  lastDonationDate: { type: Date, default: null },
  location: {
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 }
  }
}, { timestamps: true });

donorSchema.index({ hospital: 1, bloodGroup: 1, available: 1 });
export default mongoose.model("Donor", donorSchema);
