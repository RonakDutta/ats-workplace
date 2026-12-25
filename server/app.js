import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import accountRoutes from "./routes/accountRoutes.js";
import roleRoutes from "./routes/roleRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";
import analyzeRoutes from "./routes/analyzeRoutes.js";
import metricsRoutes from "./routes/metricsRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import { authenticateToken } from "./middleware/authMiddleware.js";
import { handleError, notFound } from "./middleware/errorMiddleware.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);

// Everything below needs a signed in user.
app.use("/api", authenticateToken);
app.use("/api/account", accountRoutes);

// For recruiters.
app.use("/api/roles", roleRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/analyze", analyzeRoutes);
app.use("/api/metrics", metricsRoutes);

// For job seekers.
app.use("/api/resumes", resumeRoutes);
app.use("/api/jobs", jobRoutes);

app.use(notFound);
app.use(handleError);

export default app;
