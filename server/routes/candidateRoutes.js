import express from "express";
import {
  deleteCandidate,
  getAllCandidates,
  rescoreCandidate,
  updateCandidate,
} from "../controller/candidateController.js";

const router = express.Router();

router.get("/", getAllCandidates);
router.patch("/:id", updateCandidate);
router.delete("/:id", deleteCandidate);
router.post("/:id/rescore", rescoreCandidate);

export default router;
