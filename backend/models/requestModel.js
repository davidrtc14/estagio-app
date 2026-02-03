import dbConfig from "../db/dbConfig.js";

let pool;

async function init() {
  if (!pool) {
    pool = await dbConfig.initPool();
  }
}

async function createRequest({
  nome_documento,
  descricao,
  quantidade,
  setor_remetente_id,
  setor_destinatario_id,
  requerente_id,
  observacoes,
}) {
  await init();
  const sql =
    "INSERT INTO solicitacoes (nome_documento, descricao, quantidade, setor_remetente_id, setor_destinatario_id, requerente_id, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?)";
  const [result] = await pool.query(sql, [
    nome_documento,
    descricao,
    quantidade,
    setor_remetente_id,
    setor_destinatario_id,
    requerente_id,
    observacoes,
  ]);
  return result.insertId;
}

async function getRequest(id) {
  await init();
  const sql = "SELECT * FROM solicitacoes WHERE id = ?";
  const [rows] = await pool.query(sql, [id]);
  return rows[0];
}

async function getRequestInfo(id) {
  await init();

  const sql = `
    SELECT
      r.*,

      sr.id AS remetente_id,
      sr.descricao_setor AS remetente_descricao,

      sd.id AS destinatario_id,
      sd.descricao_setor AS destinatario_descricao,

      u.id AS requerente_id,
      u.username AS requerente_username

    FROM solicitacoes r
    JOIN setores sr ON sr.id = r.setor_remetente_id
    JOIN setores sd ON sd.id = r.setor_destinatario_id
    JOIN usuarios u ON u.id = r.requerente_id
    WHERE r.id = ?
  `;

  const [rows] = await pool.query(sql, [id]);
  return rows[0] ?? null;
}

async function getDepartmentRequest(setor_id) {
  await init();
  const sql =
    "SELECT * FROM solicitacoes WHERE setor_remetente_id = ? OR setor_destinatario_id = ?";
  const [rows] = await pool.query(sql, [setor_id, setor_id]);
  return rows;
}

async function getUserRequests(requerente_id) {
  await init();
  const sql = "SELECT * FROM solicitacoes WHERE requerente_id = ?";
  const [rows] = await pool.query(sql, [requerente_id]);
  return rows;
}

async function getAllRequests() {
  await init();
  const sql = "SELECT * FROM solicitacoes";
  const [rows] = await pool.query(sql);
  return rows;
}

async function finishRequest(id) {
  await init();
  const sql = "UPDATE solicitacoes SET solicitacao_status = 0 WHERE id = ?";
  await pool.query(sql, [id]);
  const [rows] = await pool.query("SELECT * FROM solicitacoes WHERE id = ?", [
    id,
  ]);
  return rows[0];
}

async function filterRequests({
  setor_id,
  solicitacao_status,
  requerente_id,
  criado_em,
}) {
  await init();

  const sql = `
    SELECT *
    FROM solicitacoes
    WHERE (
      ? IS NULL
      OR setor_remetente_id = ?
      OR setor_destinatario_id = ?
    )
    AND (? IS NULL OR solicitacao_status = ?)
    AND (? IS NULL OR requerente_id = ?)
    AND (? IS NULL OR DATE(criado_em) = ?)
  `;

  const [rows] = await pool.query(sql, [
    setor_id,
    setor_id,
    setor_id,
    solicitacao_status,
    solicitacao_status,
    requerente_id,
    requerente_id,
    criado_em,
    criado_em,
  ]);

  return rows;
}

export default {
  createRequest,
  getRequest,
  getRequestInfo,
  getDepartmentRequest,
  getAllRequests,
  getUserRequests,
  finishRequest,
  filterRequests,
};
