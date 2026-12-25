import express from "express";
import {
  checkJob,
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  updateJob,
} from "../controller/jobController.js";

const router = express.Router();

router.post("/", createJob);
router.get("/", getAllJobs);
router.get("/:id", getJobById);
router.patch("/:id", updateJob);
router.delete("/:id", deleteJob);
router.post("/:id/check", checkJob);

export default router;
