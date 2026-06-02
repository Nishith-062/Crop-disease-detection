import express from "express";
import multer from "multer";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { createDiagnosis, getCropDiagnoses, getRecentDiagnoses } from "../controllers/diagnosis.controller.js";

const router = express.Router();

const upload = multer({ dest: "uploads/" });

router.post("/", protectRoute, upload.single("image"), createDiagnosis);
router.get("/recent", protectRoute, getRecentDiagnoses);
router.get("/:cropId", protectRoute, getCropDiagnoses);

export default router;
