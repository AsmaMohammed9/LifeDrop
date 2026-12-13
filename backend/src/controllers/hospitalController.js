import Hospital from "../models/Hospital.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getHospitals = asyncHandler(async (_req, res) => {
  res.json(await Hospital.find().sort({ city: 1, name: 1 }));
});
