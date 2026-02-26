import dotenv from "dotenv";

dotenv.config({ quiet: true });

const getArg = (name) => {
  const index = process.argv.indexOf(name);
  if (index === -1) {
    return undefined;
  }

  return process.argv[index + 1];
};

const normalize = (value) => String(value || "").trim();

const apiOrigin = normalize(getArg("--origin") || process.env.SMOKE_API_ORIGIN || "http://localhost:3001").replace(/\/$/, "");
const apiBase = `${apiOrigin}/api`;

const email = normalize(getArg("--email") || process.env.ADMIN_EMAIL).toLowerCase();
const password = normalize(getArg("--password") || process.env.ADMIN_PASSWORD);

if (!email || !password) {
  console.error(
    "Usage: node smoke-test-admin-to-user.js --email <admin_email> --password <admin_password> [--origin http://localhost:3001]"
  );
  process.exit(1);
}

const requestJson = async (method, path, { token, body } = {}) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${apiBase}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === "string" ? payload : payload?.error || payload?.message || "Request failed";
    throw new Error(`${method} ${path} failed (${response.status}): ${message}`);
  }

  return payload;
};

const run = async () => {
  console.log(`Running admin->user smoke test against ${apiBase}`);

  const health = await requestJson("GET", "/ready");
  console.log("API ready:", health);

  const auth = await requestJson("POST", "/auth/signin", {
    body: {
      email,
      password,
    },
  });

  if (!auth?.token) {
    throw new Error("Sign in succeeded but token was not returned.");
  }

  const role = auth?.profile?.role;
  if (role !== "admin" && role !== "super_admin") {
    throw new Error(`User is not admin-capable. Current role: ${role || "unknown"}`);
  }

  const stamp = Date.now();
  const created = await requestJson("POST", "/news", {
    token: auth.token,
    body: {
      title: `Smoke Test News ${stamp}`,
      summary: "Smoke test summary",
      content: "Smoke test content",
      category: "Markets",
      author: "Smoke Test",
      publish_date: new Date().toISOString().slice(0, 10),
      status: "published",
    },
  });

  if (!created?.id) {
    throw new Error("News creation returned no id.");
  }

  const publicNews = await requestJson("GET", "/news");
  const visibleToUsers = Array.isArray(publicNews) && publicNews.some((item) => item?.id === created.id);
  if (!visibleToUsers) {
    throw new Error("Created published news is not visible in public /api/news response.");
  }

  await requestJson("DELETE", `/news/${created.id}`, { token: auth.token });
  console.log("PASS: admin create is visible to user list, then cleanup delete succeeded.");
};

run().catch((error) => {
  console.error("Smoke test failed:", error.message);
  process.exit(1);
});
