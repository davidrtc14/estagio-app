import reportModel from "../models/reportModel.js";
import sse from "../utils/sse.js";

async function CreateNewReport(req, res) {
  try {
    const report = req.body;
    const newReport = await reportModel.createReport(report);

    sse.sendEventToAll({
      tipo: "novo_chamado",
      id: newReport
    });

    return res
      .status(200)
      .json({ sucesso: "Chamado aberto com sucesso!", id: newReport });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no Servidor" });
  }
}

async function searchReport(req, res) {
  try {
    const reportId = req.params.id;
    const searchedReport = await reportModel.searchReport(reportId);

    if (
      !searchedReport ||
      searchedReport === null ||
      searchedReport.length === 0
    ) {
      return res.status(400).json({ erro: "Chamado não encontrado" });
    }

    return res
      .status(200)
      .json({ sucesso: "Chamado encontrado", report: searchedReport });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function searchForDepartment(req, res) {
  try {
    const setorId = req.params.setor_id;
    const searchedReport = await reportModel.searchForDepartment(setorId);

    if (
      !searchedReport ||
      searchedReport === null ||
      searchedReport.length === 0
    ) {
      return res.status(400).json({ erro: "Nenhum chamado encontrado" });
    }

    return res
      .status(200)
      .json({ sucesso: "Chamados encontrados", report: searchedReport });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function searchForUser(req, res){
  try{
    const usuario_id = Number(req.params.usuario_id);

    if(usuario_id.isNaN || !usuario_id){
      return res.status(400).json({erro: 'O ID do usuário precisa ser um número válido'});
    }
  
    const userReports = await reportModel.searchForUser(usuario_id);

    if(!userReports || userReports === null || userReports.length === 0){
      return res.status(404).json({erro: "Nenhum chamado foi encontrado"});
    }

    return res.status(200).json({sucesso: "Chamados encontrados com sucesso!", reports: userReports});
  } catch(err){
    console.log(err);
    return res.status(500).json({erro: "Erro no servidor"});
  }
}

async function getAllReports(req, res) {
  try{
    const reportsResponse = await reportModel.getAllReports();

    if(!reportsResponse || reportsResponse.length === 0){
      return res.status(404).json({erro: "Nenhum chamado encontrado"});
    }

    return res.status(200).json({sucesso: "Chamados encontrados", reports: reportsResponse});
  }catch(err){
    console.log(err);
    return res.status(500).json({erro: "Erro no servidor"});
  }
}

async function finishReport(req, res) {
  try {
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return res
        .status(400)
        .json({ erro: "ID do chamado inválido ou não fornecido" });
    }

    const finishedReport = await reportModel.finishReport(id);
    return res
      .status(200)
      .json({
        sucesso: "Chamado finalizado com sucesso!",
        report: finishedReport,
      });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: "Erro no servidor" });
  }
}

async function filterReports(req, res){
try {
  let { setor_id, chamado_status, usuario_id, criado_em } = req.query; // ou params, dependendo da sua rota

  setor_id = setor_id || null;
  chamado_status = chamado_status || null;
  usuario_id = usuario_id || null;
  criado_em = criado_em || null;

  if(!setor_id && !chamado_status && !usuario_id && !criado_em){
    return res.status(400).json({ erro: "Nenhum parâmetro selecionado para filtragem" });
  }

  const filtredReports = await reportModel.filterReports({
    setor_id,
    chamado_status,
    usuario_id,
    criado_em
  });

  if(!filtredReports || filtredReports.length === 0){
    return res.status(404).json({ erro: "Chamados não encontrados" });
  }

  return res.status(200).json({ 
    sucesso: "Chamados filtrados!", 
    reports: filtredReports 
  });

} catch(err) {
  console.log(err);
  return res.status(500).json({ erro: "Erro no servidor" });
}

}

export default { CreateNewReport, searchReport, getAllReports, searchForDepartment, searchForUser ,finishReport, filterReports };
