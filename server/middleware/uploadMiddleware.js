import multer from "multer";
import { HttpError } from "./errorMiddleware.js";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 20;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  // Keeps names such as "Zoë.pdf" intact.
  defParamCharset: "utf8",
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") return cb(null, true);
    cb(new HttpError(400, "Only PDF files are allowed."));
  },
});

/** Several candidates, for a recruiter. */
export const uploadResumes = upload.array("candidates", MAX_FILES);

/** One of the user's own resumes, for a job seeker. */
export const uploadResume = upload.single("resume");
