import fs from "fs";
import path from "path";
import multer from "multer";
import sharp from "sharp";
import { fileURLToPath } from "url";
import registerModel from "../models/registerModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, "../user_uploads/profile_photos");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // nome único
  },
});

export const upload = multer({ storage });

async function registerUser(req, res) {
  try {
    const user = req.body;
    const newUser = await registerModel.createUser(user);
    return res.status(200).json({ sucesso: "Usuário criado com sucesso!", id: newUser });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function updateUserInfo(req, res) {
  try {
    const id = req.params.id;
    const newInfo = req.body;
    const updatedUser = await registerModel.updateUser(id, newInfo);

    if (!updatedUser) {
      return res.status(400).json({ erro: "Usuário não encontrado" });
    }

    return res.status(200).json({
      sucesso: "Usuário atualizado com sucesso!",
      user: updatedUser,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function updatePfp(req, res) {
  upload.single("profile_photo")(req, res, async (err) => {
    try {
      if (err) {
        return res.status(400).json({ erro: "Falha no upload do arquivo" });
      }

      const { id } = req.body;
      if (!req.file) {
        return res.status(400).json({ erro: "Nenhum arquivo enviado" });
      }

      const inputPath = path.resolve(
        req.file.destination,
        req.file.filename
      );

      const baseName = path.parse(req.file.filename).name;
      const outputFilename = `${baseName}.webp`;

      const outputPath = path.resolve(
        req.file.destination,
        outputFilename
      );

      await sharp(inputPath)
        .resize({ width: 1024 })
        .webp({ quality: 70 })
        .toFile(outputPath);

      fs.unlink(inputPath, () => {});

      const pfp_path = `/user_uploads/profile_photos/${outputFilename}`;

      await registerModel.updatePfp({ pfp_path, id });

      return res.status(200).json({
        sucesso: "Foto de perfil atualizada!",
        path: pfp_path,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ erro: "Erro interno no servidor" });
    }
  });
}


async function getAllUsers(req, res){
  try{
    const users = await registerModel.getAllUsers();

    if(!users){
      return res.status(400).json({erro: "Usuários não encontrados"});
    }

    return res.status(200).json({sucesso: "Usuários encontrados!", users: users});

  }catch(err){
    console.log(err);
    return res.status(500).json({erro: "Erro no servidor"});
  }
}

export default { registerUser, updateUserInfo, updatePfp, getAllUsers };
