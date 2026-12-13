import Inventory from "../models/Inventory.js";
import { BLOOD_GROUPS } from "../utils/blood.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getInventory = asyncHandler(async (req, res) => {
  const rows = await Inventory.find().sort({ bloodGroup: 1 });
  res.json(rows);
});
export const updateInventory = asyncHandler(async (req, res) => {
  const { bloodGroup, units, lowStockThreshold } = req.body;
  if (!BLOOD_GROUPS.includes(bloodGroup)) return res.status(400).json({ message: "Invalid blood group" });
  if (!Number.isInteger(Number(units)) || Number(units) < 0)
    return res.status(400).json({ message: "Units must be a non-negative whole number" });
  const item = await Inventory.findOneAndUpdate(
    { bloodGroup },
    { $set: { units: Number(units), lowStockThreshold: Number(lowStockThreshold ?? 5), updatedAt: new Date() } },
    { new: true, upsert: true, runValidators: true }
  );
  res.json(item);
});
