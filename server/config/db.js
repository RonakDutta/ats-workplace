import pg from "pg";
import { DATABASE_URL } from "./env.js";

const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(DATABASE_URL);

const pool = new pg.Pool({
  connectionString: DATABASE_URL,
  // Hosted databases need SSL, a local one usually does not support it.
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

// Without this, a dropped idle connection would crash the server.
pool.on("error", (error) => console.error("Database connection error:", error.message));

export default pool;
