import dbConfig from "../db/dbConfig.js";

let pool;

async function init(){
    if(!pool){
        pool = await dbConfig.initPool()
    }
}

async function login(email){
    await init();
    const sql = "SELECT id, username, email, userpassword, setor_id, pfp_path FROM usuarios WHERE email = ?";
    const [rows] = await pool.query(sql, [email]);
    return rows[0];
}

export default {login}