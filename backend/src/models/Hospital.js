import mongoose from "mongoose";

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  city: { type: String, required: true, trim: true },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  mapNote: { type: String, default: "Approximate map pin; verify the exact hospital entrance before real-world use." }
}, { timestamps: true });

export default mongoose.model("Hospital", hospitalSchema);
