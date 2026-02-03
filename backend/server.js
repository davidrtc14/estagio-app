import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dbConfig from "./db/dbConfig.js";
import registerRoutes from "./routes/registerRoutes.js";
import loginRoutes from "./routes/loginRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import departmentsRoutes from "./routes/departmentsRoutes.js";
import filterRoutes from "./routes/filterRoutes.js";
import streamRoutes from "./routes/streamRoutes.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({
  origin: ["http://localhost", "http://127.0.0.1"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));


app.use(helmet());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(
  "/user_uploads/profile_photos",
  express.static(path.join(__dirname, "user_uploads/profile_photos"), {
    setHeaders: (res) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  })
);

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await dbConfig.initPool();

    const uploadDir = "uploads";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }

    app.get("/", (req, res) => {
      res.send("Servidor Rodando!");
    });

    app.use("/api", registerRoutes);
    app.use("/api", loginRoutes);
    app.use("/api", reportRoutes);
    app.use("/api", requestRoutes);
    app.use("/api", departmentsRoutes);
    app.use("/api", filterRoutes);
    app.use("/api", streamRoutes);

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Servidor rodando no endereço: http://localhost:${PORT}/`);
    });
  } catch (err) {
    console.log("Erro ao se comunicar com o banco de dados:", err);
    process.exit(1);
  }
}

startServer();
