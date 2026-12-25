import express from "express";
import {
  createResume,
  deleteResume,
  getAllResumes,
  getResumeById,
  renameResume,
  replaceResumeFile,
} from "../controller/resumeController.js";
import { uploadResume } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getAllResumes);
router.post("/", uploadResume, createResume);
router.get("/:id", getResumeById);
router.patch("/:id", renameResume);
router.put("/:id/file", uploadResume, replaceResumeFile);
router.delete("/:id", deleteResume);

export default router;
