"use strict";

const DEV_KEY = "pc_dev_test_key_do_not_use_in_production";

function send401(res, message) {
  const body = JSON.stringify({ error: "Unauthorized", message });
  res.writeHead(401, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) });
  res.end(body);
}

function getValidKeys() {
  if (process.env.API_KEYS) {
    return process.env.API_KEYS.split(",").map(k => k.trim()).filter(Boolean);
  }
  if (process.env.NODE_ENV !== "production") return [DEV_KEY];
  return [];
}

function authenticate(req, res, next) {
  if (process.env.NODE_ENV === "test") return next();
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return send401(res, "Missing or malformed Authorization header. Expected: Bearer {api_key}");
  }
  const token = authHeader.slice(7).trim();
  if (!getValidKeys().includes(token)) {
    return send401(res, "Invalid API key.");
  }
  req.org = { id: "client", tier: "platform" };
  next();
}

module.exports = { authenticate, DEV_KEY };
