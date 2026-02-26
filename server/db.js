import mysql from "mysql2/promise";
import config from "./config.js";

let pool;

export const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: config.mysql.host,
      port: config.mysql.port,
      user: config.mysql.user,
      password: config.mysql.password,
      database: config.mysql.database,
      waitForConnections: true,
      connectionLimit: config.mysql.connectionLimit,
      queueLimit: 0,
      decimalNumbers: true,
      dateStrings: true,
      timezone: "Z",
    });
  }

  return pool;
};

export const query = async (sql, params = []) => {
  const [rows] = await getPool().execute(sql, params);
  return rows;
};

export const withTransaction = async (handler) => {
  const connection = await getPool().getConnection();

  try {
    await connection.beginTransaction();
    const result = await handler(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const closePool = async () => {
  if (!pool) {
    return;
  }

  await pool.end();
  pool = undefined;
};
