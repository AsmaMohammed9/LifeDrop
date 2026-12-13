import { Router } from "express";
import { getHospitals } from "../controllers/hospitalController.js";
import { protect } from "../middleware/auth.js";
const router = Router();
router.use(protect);
router.get("/", getHospitals);
export default router;
