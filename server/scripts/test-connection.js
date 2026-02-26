import dotenv from "dotenv";

dotenv.config({ quiet: true });

// Simple API connectivity check for MySQL backend
const apiBase = process.env.API_BASE_URL || "http://localhost:3001/api";

async function testConnection() {
  try {
    console.log("Testing MySQL API connection...");
    const response = await fetch(`${apiBase}/ready`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || "Health check failed");
    }

    console.log("Connection successful:", data);
    return true;
  } catch (error) {
    console.error("Connection failed:", error.message);
    return false;
  }
}

const ok = await testConnection();
if (!ok) {
  process.exit(1);
}
