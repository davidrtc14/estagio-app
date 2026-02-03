import dbConfig from "../db/dbConfig.js";

let pool;

async function init(){
    if(!pool){
        pool = await dbConfig.initPool();
    }
}

async function getDepartments(){
    await init();
    const sql = "SELECT * FROM setores";
    const [rows] = await pool.query(sql);
    return rows;
}

async function getDepartmentInfo(id){
    await init();
    const sql = "SELECT * FROM setores WHERE id = ?";
    const [rows] = await pool.query(sql, [id]);
    return rows[0];
}

export default { getDepartments, getDepartmentInfo }