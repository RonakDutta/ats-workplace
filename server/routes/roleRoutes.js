import express from "express";
import {
  createRole,
  deleteRole,
  getAllRoles,
  getRoleById,
  renameRole,
  updateRole,
} from "../controller/roleController.js";

const router = express.Router();

router.post("/", createRole);
router.get("/", getAllRoles);
router.get("/:id", getRoleById);
router.put("/:id", updateRole);
router.patch("/:id", renameRole);
router.delete("/:id", deleteRole);

export default router;
