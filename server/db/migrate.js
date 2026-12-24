import { readFile } from "node:fs/promises";
import pool from "../config/db.js";

const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");

await pool.query(schema);
console.log("Database is up to date.");
await pool.end();
