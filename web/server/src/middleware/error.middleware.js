import { ZodError } from "zod";
import multer from "multer";

const errorHandler = (err, req, res, _next) => {
  const statusCode =
    err instanceof ZodError
      ? 400
      : err instanceof multer.MulterError
        ? 400
        : err?.statusCode || (["ValidationError", "CastError"].includes(err?.name) ? 400 : err?.code === 11000 ? 409 : 500);

  // Expected client/auth/validation errors should not flood the server console.
  if (statusCode >= 500) {
    console.error(JSON.stringify({ level: "error", event: "request_failed", requestId: req.requestId, method: req.method, path: req.path, message: err.message, stack: process.env.NODE_ENV === "production" ? undefined : err.stack }));
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: err.issues?.[0]?.message || "Invalid request",
    });
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === "LIMIT_FILE_SIZE"
        ? "Image is too large. Maximum size is 5MB."
        : err.message,
    });
  }

  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    return res.status(409).json({
      success: false,
      message: fields.length
        ? `${fields.join(", ")} already exists.`
        : "A record with these details already exists.",
    });
  }

  if (err?.name === "ValidationError") {
    const message = Object.values(err.errors || {})[0]?.message || "Validation failed";
    return res.status(400).json({ success: false, message });
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && process.env.NODE_ENV === "production" ? "Internal Server Error" : (err?.message || "Internal Server Error"),
    requestId: req.requestId,
  });
};

export default errorHandler;
