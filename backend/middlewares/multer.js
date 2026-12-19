import fs from "node:fs";
import path from "node:path";
import multer from "multer";

const uploadsDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

export const singleUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
}).single("file");

/**
 * Run multer only for multipart/form-data requests so JSON requests also work cleanly.
 */
export const optionalSingleUpload = (req, res, next) => {
  const contentType = req.headers["content-type"] || "";
  if (contentType.includes("multipart/form-data")) {
    return singleUpload(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          message: err.message || "File upload failed",
          success: false,
        });
      }
      next();
    });
  }
  return next();
};
