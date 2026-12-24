import dotenv from "dotenv";

dotenv.config({ quiet: true });

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
  return value;
};

export const DATABASE_URL = required("DATABASE_URL");
export const JWT_SECRET = required("JWT_SECRET");
export const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";
export const PORT = process.env.PORT || 5000;
