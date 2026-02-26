import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import config from "./config.js";

const sqlFileArg = process.argv[2];
if (!sqlFileArg) {
  console.error("Usage: node run-sql-file.js <path-to-sql-file>");
  process.exit(1);
}

const absolutePath = path.resolve(process.cwd(), sqlFileArg);
if (!fs.existsSync(absolutePath)) {
  console.error(`SQL file not found: ${absolutePath}`);
  process.exit(1);
}

const rawSql = fs.readFileSync(absolutePath, "utf8");

const toMysqlIdentifier = (value) => {
  if (!/^[A-Za-z0-9_]+$/.test(value)) {
    throw new Error("MYSQL_DATABASE must only contain letters, numbers, and underscores.");
  }

  return `\`${value}\``;
};

const databaseIdentifier = toMysqlIdentifier(config.mysql.database);
const bootstrapSql = `CREATE DATABASE IF NOT EXISTS ${databaseIdentifier} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\nUSE ${databaseIdentifier};\n`;
const sql = `${bootstrapSql}\n${rawSql}`;

const baseConfig = {
  host: config.mysql.host,
  port: config.mysql.port,
  user: config.mysql.user,
  password: config.mysql.password,
  database: config.mysql.database,
  multipleStatements: true,
  dateStrings: true,
  timezone: "Z",
};

const connectForSql = async () => {
  try {
    return await mysql.createConnection(baseConfig);
  } catch (error) {
    // Allow schema bootstrap on fresh environments where the DB does not exist yet.
    if (error?.code !== "ER_BAD_DB_ERROR") {
      throw error;
    }

    const { database, ...withoutDatabase } = baseConfig;
    return mysql.createConnection(withoutDatabase);
  }
};

const connection = await connectForSql();

try {
  await connection.query(sql);
  console.log(`Executed SQL file successfully: ${sqlFileArg}`);
} finally {
  await connection.end();
}
