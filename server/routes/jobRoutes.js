import express from "express";
import {
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  recheckJob,
  updateJob,
} from "../controller/jobController.js";

const router = express.Router();

router.post("/", createJob);
router.get("/", getAllJobs);
router.get("/:id", getJobById);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);
router.post("/:id/recheck", recheckJob);

export default router;
