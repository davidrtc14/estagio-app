import dbConfig from "../db/dbConfig.js";

let pool

async function init() {
    if(!pool){
        pool = await dbConfig.initPool();
    }
}

//Object destruction, pois a função espera esses valores como parâmetro, e eles estão dentro de um objeto
async function createUser({username, email, userpassword, setor_id}){
    await init();
    const sql = "INSERT INTO usuarios (username, email, userpassword, setor_id) VALUES (?, ?, ?, ?)";
    const [result] = await pool.query(sql, [username, email, userpassword, setor_id]); //Array destruction no inicio, pois o .query retorna um array, e dentro, ele espera um array na ordem descrita na query (sql, [array com valores])
    return result.insertId;
}

async function updateUser(id, {username, email}){
    await init();
    const sql = "UPDATE usuarios SET username = ?, email = ? WHERE id = ?";
    await pool.query(sql, [username, email, id]);

    const [rows] = await pool.query("SELECT id, username, email, setor_id, pfp_path FROM usuarios WHERE id = ?", [id]);
    return rows[0];
}

async function verifyEmail(email){
    await init();
    const sql = "SELECT email FROM usuarios WHERE email = ?"
    const [rows] = await pool.query(sql, [email]);
    return rows[0];
}

async function updatePfp({pfp_path, id}){
    await init();
    const sql = "UPDATE usuarios SET pfp_path = ? WHERE id = ?";
    const [result] = await pool.query(sql, [pfp_path, id]);
    return result.affectedRows > 0;
}

async function getAllUsers(){
    await init();
    const sql = "SELECT id, username FROM usuarios";
    const [rows] = await pool.query(sql);
    return rows;
}

export default { createUser, updateUser, verifyEmail, updatePfp, getAllUsers }