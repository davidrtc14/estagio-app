import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { uploadAndGetColumns, filterAndDownload } from "../controllers/filterController.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const tempDir = path.resolve('./temp');
    
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    cb(null, tempDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'upload-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

router.post('/upload', upload.single('csvfile'), uploadAndGetColumns);
router.post('/filter-download', filterAndDownload);

export default router;