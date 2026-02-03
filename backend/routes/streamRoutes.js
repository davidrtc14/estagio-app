import express from "express";
import sseStream from "../controllers/streamController.js";

const router = express.Router();

router.get("/stream", sseStream);

export default router;
