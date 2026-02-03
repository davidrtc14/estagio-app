import requestModel from "../models/requestModel.js";
import fs from "fs";
import path from "path";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { fileURLToPath } from "url";
import { exec } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createNewRequest(req, res) {
  try {
    const request = req.body;
    const newRequest = await requestModel.createRequest(request);
    return res
      .status(200)
      .json({ sucesso: "Solicitação enviada com sucesso", id: newRequest });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function getRequest(req, res) {
  try {
    const requestId = Number(req.params.id);

    if (isNaN(requestId)) {
      return res.status(400).json({ erro: "ID da solicitação inválido" });
    }

    const selectedRequest = await requestModel.getRequest(requestId);

    if (!selectedRequest) {
      return res.status(404).json({ erro: "Solicitação não encontrada" });
    }

    return res.status(200).json({
      sucesso: "Solicitação encontrada!",
      request: selectedRequest,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function getDepartmentRequest(req, res) {
  try {
    const setorId = Number(req.params.setor_id);

    if (isNaN(setorId)) {
      return res.status(400).json({ erro: "ID do setor inválido" });
    }

    const departmentRequests = await requestModel.getDepartmentRequest(setorId);

    if (!departmentRequests || departmentRequests.length === 0) {
      return res.status(404).json({ erro: "Solicitações não encontradas" });
    }

    return res
      .status(200)
      .json({
        sucesso: "Solicitações encontradas!",
        requests: departmentRequests,
      });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function getUserRequests(req, res) {
  try {
    const requerente_id = Number(req.params.requerente_id);

    if (requerente_id.isNaN || !requerente_id) {
      return res
        .status(400)
        .json({ erro: "O id do requerente precisa ser um número válido" });
    }

    const userRequests = await requestModel.getUserRequests(requerente_id);

    if (!userRequests || userRequests === null || userRequests.length === 0) {
      return res
        .status(404)
        .json({ erro: "Nenhuma solicitação foi encontrada" });
    }

    return res
      .status(200)
      .json({ sucesso: "Solicitações encontradas!", requests: userRequests });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function getAllRequests(req, res) {
  try {
    const requestsResponse = await requestModel.getAllRequests();

    if (!requestsResponse || requestsResponse.length === 0) {
      return res
        .status(404)
        .json({ erro: "Nenhuma solicitação foi encontrada" });
    }

    return res
      .status(200)
      .json({
        sucesso: "Solicitações encontradas!",
        requests: requestsResponse,
      });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function finishRequest(req, res) {
  try {
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return res
        .status(400)
        .json({ erro: "ID da solicitação inválido ou não fornecido" });
    }

    const finishedRequest = await requestModel.finishRequest(id);
    return res.status(200).json({
      sucesso: "Solicitação finalizada com sucesso!",
      request: finishedRequest,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function filterRequests(req, res) {
  try {
    let { setor_id, solicitacao_status, requerente_id, criado_em } =
      req.query;

    setor_id = setor_id || null;
    solicitacao_status = solicitacao_status || null;
    requerente_id = requerente_id || null;
    criado_em = criado_em || null;

    if (
      !setor_id &&
      !solicitacao_status &&
      !requerente_id &&
      !criado_em
    ) {
      return res
        .status(400)
        .json({ erro: "Nenhum parâmetro selecionado para filtragem" });
    }

    const filtredRequests = await requestModel.filterRequests({
      setor_id,
      solicitacao_status,
      requerente_id,
      criado_em,
    });

    if (!filtredRequests || filtredRequests.length === 0) {
      return res.status(404).json({ erro: "Solicitações não encontradas" });
    }

    return res.status(200).json({
      sucesso: "Solicitações filtradas!",
      requests: filtredRequests,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function exportDocxFile(req, res) {
  try {
    const requestId = Number(req.params.id);

    if (isNaN(requestId)) {
      return res.status(400).json({ erro: "ID da solicitação inválido" });
    }

    const selectedRequest = await requestModel.getRequestInfo(requestId);

    if (!selectedRequest) {
      return res.status(404).json({ erro: "Solicitação não encontrada" });
    }

    const solicitacao = selectedRequest;

    const templatePath = path.resolve(
      __dirname,
      "../templates/recibo_solicitacao_template.docx"
    );

    const content = fs.readFileSync(templatePath, "binary");

    const zip = new PizZip(content);

    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    const formatDate = (d) =>
      d ? new Date(d).toLocaleDateString("pt-BR") : "";

    doc.setData({
      criado_em: formatDate(solicitacao.criado_em),
      id: solicitacao.id,
      nome_documento: solicitacao.nome_documento,
      descricao: solicitacao.descricao,
      quantidade: solicitacao.quantidade,
      remetente_descricao: solicitacao.remetente_descricao,
      destinatario_descricao: solicitacao.destinatario_descricao,
      requerente_username: solicitacao.requerente_username,
      data_transferencia: solicitacao.data_transferencia,
      observacoes: solicitacao.observacoes,
    });

    doc.render();

    const buffer = doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=transferencia_${requestId}.docx`
    );

    return res.send(buffer);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function exportPdfFile(req, res) {
  try {
    const requestId = Number(req.params.id);

    if (isNaN(requestId)) {
      return res.status(400).json({ erro: "ID da solicitação inválido" });
    }

    const solicitacao = await requestModel.getRequestInfo(requestId);

    if (!solicitacao) {
      return res.status(404).json({ erro: "Solicitação não encontrada" });
    }

    const templatePath = path.resolve(
      __dirname,
      "../templates/recibo_solicitacao_template.docx"
    );

    const content = fs.readFileSync(templatePath, "binary");
    const zip = new PizZip(content);

    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    const formatDate = (d) =>
      d ? new Date(d).toLocaleDateString("pt-BR") : "";

    doc.setData({
      criado_em: formatDate(solicitacao.criado_em),
      id: solicitacao.id,
      nome_documento: solicitacao.nome_documento,
      descricao: solicitacao.descricao,
      quantidade: solicitacao.quantidade,
      remetente_descricao: solicitacao.remetente_descricao,
      destinatario_descricao: solicitacao.destinatario_descricao,
      requerente_username: solicitacao.requerente_username,
      data_transferencia: solicitacao.data_transferencia,
      observacoes: solicitacao.observacoes,
    });

    doc.render();

    const buffer = doc.getZip().generate({ type: "nodebuffer" });

    const tmpDir = path.resolve(__dirname, "../tmpReqFiles");
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }

    const docxPath = path.join(tmpDir, `transferencia_${requestId}.docx`);
    const pdfPath = path.join(tmpDir, `transferencia_${requestId}.pdf`);

    fs.writeFileSync(docxPath, buffer);

    exec(
      `libreoffice --headless --convert-to pdf "${docxPath}" --outdir "${tmpDir}"`,
      (err) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ erro: "Erro ao gerar PDF" });
        }

        res.download(pdfPath, () => {
          fs.unlinkSync(docxPath);
          fs.unlinkSync(pdfPath);
        });
      }
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

export default {
  createNewRequest,
  getRequest,
  getDepartmentRequest,
  getUserRequests,
  getAllRequests,
  finishRequest,
  filterRequests,
  exportDocxFile,
  exportPdfFile,
};
