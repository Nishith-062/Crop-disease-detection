import express from "express";
import { addCrop, getUserCrops } from "../controllers/crop.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", protectRoute, addCrop);
router.get("/", protectRoute, getUserCrops);

export default router;
