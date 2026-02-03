import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function connectWithRetry(config, retries = 10, delay = 5000) {
  for (let i = 0; i < retries; i++) {
    try {
      const pool = mysql.createPool(config);
      const conn = await pool.getConnection();
      conn.release();
      console.log("Conexão com o banco efetuada!");
      return pool;
    } catch (err) {
      console.log(`Tentativa ${i + 1} falhou, aguardando ${delay}ms...`);
      await new Promise(res => setTimeout(res, delay));
    }
  }
  throw new Error("Não foi possível conectar ao MySQL após várias tentativas");
}

async function initPool() {
  const pool = await connectWithRetry({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10
  });
  return pool;
}

export default { initPool };