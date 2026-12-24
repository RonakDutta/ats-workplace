import express from "express";
import { analyzeCandidates } from "../controller/analyzeController.js";
import { uploadResumes } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", uploadResumes, analyzeCandidates);

export default router;
