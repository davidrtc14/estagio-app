import dbConfig from "../db/dbConfig.js";

let pool;

async function init(){
    if(!pool){
        pool = await dbConfig.initPool()
    }
}

async function createReport({titulo, descricao, usuario_nome , usuario_id, setor_id}){
    await init();
    const sql = "INSERT INTO chamados (titulo, descricao, usuario_nome, usuario_id, setor_id) VALUES (?, ?, ?, ?, ?)";
    const [result] = await pool.query(sql, [titulo, descricao, usuario_nome ,usuario_id, setor_id]);
    return result.insertId;
}

async function searchReport(id){
    await init();
    const sql = "SELECT * FROM chamados WHERE id = ?";
    const [rows] = await pool.query(sql, [id]);
    return rows;
}

async function searchForDepartment(setor_id){
    await init();
    const sql = "SELECT * FROM chamados WHERE setor_id = ?";
    const [rows] = await pool.query(sql, [setor_id]);
    return rows;
}

async function searchForUser(usuario_id){
    await init();
    const sql = "SELECT * FROM chamados WHERE usuario_id = ?";
    const [rows] = await pool.query(sql, [usuario_id]);
    return rows;
}

async function getAllReports(){
    await init();
    const sql = "SELECT * FROM chamados";
    const [rows] = await pool.query(sql);
    return rows;
}

async function finishReport(id){
    await init();
    const sql = "UPDATE chamados SET chamado_status = 0 WHERE id = ?";
    await pool.query(sql, [id]);
    const [rows] = await pool.query("SELECT * FROM chamados WHERE id = ?", [id]);
    return rows[0];
}

async function filterReports({ setor_id, chamado_status, usuario_id, criado_em }) {
  await init();

  const sql = `
    SELECT *
    FROM chamados
    WHERE (? IS NULL OR setor_id = ?)
      AND (? IS NULL OR chamado_status = ?)
      AND (? IS NULL OR usuario_id = ?)
      AND (? IS NULL OR DATE(criado_em) = ?)
  `;

  const [rows] = await pool.query(sql, [
    setor_id, setor_id,
    chamado_status, chamado_status,
    usuario_id, usuario_id,
    criado_em, criado_em
  ]);

  return rows;
}


export default {createReport, searchReport, getAllReports ,searchForDepartment, searchForUser,finishReport, filterReports}