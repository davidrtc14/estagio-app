import fs from "fs";
import path from "path";
import duckdb from "duckdb";
import chardet from "chardet";
import iconv from "iconv-lite";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function uploadAndGetColumns(req, res) {
  if (!req.file) {
    return res.status(400).json({ erro: "Nenhum arquivo foi enviado." });
  }

  let db = null;
  const caminhoTempCSV = req.file.path;

  try {
    const detected = chardet.detectFileSync(caminhoTempCSV) || 'UTF-8';

    if (detected.toUpperCase() !== 'UTF-8') {
      const originalBuffer = fs.readFileSync(caminhoTempCSV);
      const decodedString = iconv.decode(originalBuffer, 'win1252');
      fs.writeFileSync(caminhoTempCSV, decodedString, { encoding: 'utf-8' });
    }

    db = new duckdb.Database(":memory:");
    const caminhoTempCSV_SQL = caminhoTempCSV.replace(/\\/g, "/");
    const query = `DESCRIBE SELECT * FROM read_csv_auto('${caminhoTempCSV_SQL}', header=true)`;

    const resultado = await new Promise((resolve, reject) => {
      db.all(query, (err, rows) => (err ? reject(err) : resolve(rows)));
    });

    const colunas = resultado.map((row) => row.column_name);

    return res.status(200).json({
      sucesso: true,
      tempFilename: req.file.filename,
      colunas: colunas,
    });

  } catch (err) {
    console.error("Erro ao processar o upload:", err);
    if (fs.existsSync(caminhoTempCSV)) {
      fs.unlinkSync(caminhoTempCSV);
    }
    return res.status(500).json({ erro: "Falha ao ler o arquivo enviado.", detalhe: err.message });
  } finally {
    if (db) db.close();
  }
}

export async function filterAndDownload(req, res) {
  const { tempFilename, colunasSelecionadas } = req.body;

  if (!tempFilename || !Array.isArray(colunasSelecionadas) || colunasSelecionadas.length === 0) {
    return res.status(400).json({ erro: "Dados inválidos: nome do arquivo e colunas são obrigatórios." });
  }
  
  const projectRoot = path.join(__dirname, "..");
  const pastaTemp = path.join(projectRoot, "temp");
  const caminhoOriginalTemp = path.join(pastaTemp, tempFilename);
  const caminhoFiltradoTemp = path.join(pastaTemp, `filtered_${tempFilename}`);

  let db = null;
  try {
    if (!fs.existsSync(caminhoOriginalTemp)) {
      return res.status(404).json({ erro: "Arquivo expirado ou não encontrado. Por favor, faça o upload novamente." });
    }

    db = new duckdb.Database(":memory:");
    const caminhoOriginalTemp_SQL = caminhoOriginalTemp.replace(/\\/g, "/");
    const caminhoFiltradoTemp_SQL = caminhoFiltradoTemp.replace(/\\/g, "/");
    const cols = colunasSelecionadas.map((c) => `"${c}"`).join(", ");

    const query = `
      COPY (
        SELECT ${cols}
        FROM read_csv_auto('${caminhoOriginalTemp_SQL}', header=true)
      ) TO '${caminhoFiltradoTemp_SQL}' (HEADER, DELIMITER ',');
    `;
    
    await new Promise((resolve, reject) => {
      db.run(query, (err) => (err ? reject(err) : resolve()));
    });

    const nomeAmigavelDownload = `filtrado_${Date.now()}.csv`;
    res.download(caminhoFiltradoTemp, nomeAmigavelDownload, (err) => {
      if (err) {
        console.error("Erro ao enviar o arquivo para download:", err);
      }

      if (fs.existsSync(caminhoOriginalTemp)) fs.unlinkSync(caminhoOriginalTemp);
      if (fs.existsSync(caminhoFiltradoTemp)) fs.unlinkSync(caminhoFiltradoTemp);
    });

  } catch (err) {
    console.error("Erro ao filtrar arquivo:", err);
    if (fs.existsSync(caminhoOriginalTemp)) fs.unlinkSync(caminhoOriginalTemp);
    if (fs.existsSync(caminhoFiltradoTemp)) fs.unlinkSync(caminhoFiltradoTemp);
    return res.status(500).json({ erro: "Falha ao gerar o arquivo filtrado.", detalhe: err.message });
  } finally {
    if (db) db.close();
  }
}
