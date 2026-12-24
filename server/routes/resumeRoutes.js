import express from "express";
import { deleteResume, getResume, saveResume } from "../controller/resumeController.js";
import { uploadResume } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getResume);
router.put("/", uploadResume, saveResume);
router.delete("/", deleteResume);

export default router;
