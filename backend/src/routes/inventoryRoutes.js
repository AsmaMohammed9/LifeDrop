import { Router } from "express";
import { getInventory, updateInventory } from "../controllers/inventoryController.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
router.use(protect);
router.get("/", getInventory);
router.put("/", adminOnly, updateInventory);
export default router;
