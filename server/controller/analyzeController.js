import { HttpError } from "../middleware/errorMiddleware.js";
import { scoreResume } from "../services/mlService.js";
import { saveCandidate } from "./candidateController.js";
import { findRole } from "./roleController.js";

export const analyzeCandidates = async (req, res) => {
  const { roleId, apiKey, strictness } = req.body ?? {};
  const files = req.files ?? [];

  if (!roleId) throw new HttpError(400, "Please save the role before analyzing candidates.");
  if (files.length === 0) throw new HttpError(400, "No candidate files uploaded.");

  const role = await findRole(roleId, req.user.id);
  const candidates = [];
  const failed = [];

  // One unreadable resume should not stop the others.
  for (const file of files) {
    try {
      const result = await scoreResume({ file, description: role.description, apiKey, strictness });
      candidates.push(await saveCandidate(role.id, file.originalname, result));
    } catch (error) {
      const known = error instanceof HttpError;
      if (!known) console.error("Error saving a candidate:", error);
      failed.push({
        filename: file.originalname,
        reason: known ? error.message : "Something went wrong on the server.",
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  res.json({ candidates, failed });
};
