import express from "express";
import { updateAccount } from "../controller/authController.js";

const router = express.Router();

router.patch("/", updateAccount);

export default router;
