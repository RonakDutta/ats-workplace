import multer from "multer";

/** Throw this anywhere in a controller to answer with a status and a message. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Postgres raises this when an id in the URL is not a valid id.
const INVALID_ID = "22P02";

export const notFound = (req, res) => {
  res.status(404).json({ error: "Not found." });
};

// Express 5 sends errors from async controllers here, so they need no try/catch.
// All four arguments are needed for Express to see this as an error handler.
export const handleError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === "LIMIT_FILE_SIZE";
    return res.status(400).json({
      error: tooLarge ? "Each resume can be up to 10 MB." : "The upload could not be read.",
    });
  }
  if (error.code === INVALID_ID) return res.status(404).json({ error: "Not found." });
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error(`${req.method} ${req.path}:`, error);
  res.status(error.status || 500).json({
    error: error instanceof HttpError ? error.message : "Something went wrong on the server.",
  });
};
