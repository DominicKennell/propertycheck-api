"use strict";

const http   = require("node:http");
const crypto = require("node:crypto");
const { evaluate }                                   = require("./rules/engine");
const { validateCheckRequest, validateBatchRequest } = require("./middleware/validate");
const { authenticate }                               = require("./middleware/auth");

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", c => chunks.push(c));
    req.on("end",  () => {
      try { resolve(Buffer.concat(chunks).toString() ? JSON.parse(Buffer.concat(chunks).toString()) : {}); }
      catch { reject({ code: 400, message: "Invalid JSON body" }); }
    });
    req.on("error", reject);
  });
}

function parseBodyFixed(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", c => chunks.push(c));
    req.on("end",  () => {
      const raw = Buffer.concat(chunks).toString();
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject({ code: 400, message: "Invalid JSON body" }); }
    });
    req.on("error", reject);
  });
}

function send(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data), "X-Content-Type-Options": "nosniff" });
  res.end(data);
}

function handleHealth(_req, res) {
  send(res, 200, { status: "ok", version: "1.0.0", timestamp: new Date().toISOString() });
}

function handleInfo(_req, res) {
  send(res, 200, {
    name: "PropertyCheck Compliance API", version: "1.0.0",
    endpoints: {
      "POST /v1/compliance/check": "Single property compliance check",
      "POST /v1/compliance/batch-check": "Batch compliance check (up to 1,000 listings)",
    },
  });
}

async function handleCheck(req, res) {
  const requestId = crypto.randomUUID();
  const start = Date.now();
  let body;
  try { body = await parseBodyFixed(req); }
  catch (e) { return send(res, 400, { error: "Bad Request", message: e.message, request_id: requestId }); }
  const { errors, warnings } = validateCheckRequest(body);
  if (errors.length) return send(res, 422, { error: "Validation Error", errors, request_id: requestId });
  const result = evaluate(body);
  const response = { request_id: requestId, ...result, response_time_ms: Date.now() - start };
  if (warnings.length) response.warnings = warnings;
  send(res, 200, response);
}

async function handleBatch(req, res) {
  const requestId = crypto.randomUUID();
  const start = Date.now();
  let body;
  try { body = await parseBodyFixed(req); }
  catch (e) { return send(res, 400, { error: "Bad Request", message: e.message, request_id: requestId }); }
  const { errors } = validateBatchRequest(body);
  if (errors.length) return send(res, 422, { error: "Validation Error", errors, request_id: requestId });
  const results = body.listings.map((listing, i) => {
    const id = listing.listing_id || listing.id || `item_${i}`;
    try { return { listing_id: id, ...evaluate(listing) }; }
    catch (err) { return { listing_id: id, error: "Failed to evaluate", detail: err.message }; }
  });
  const highRiskCount = results.filter(r => r.risk_level === "high" || r.risk_level === "critical").length;
  send(res, 200, { request_id: requestId, processed: results.length, high_risk_count: highRiskCount, results, response_time_ms: Date.now() - start });
}

const rateLimitMap = new Map();
function rateLimit(ip) {
  const now = Date.now(), window = 60_000, max = 100;
  const entry = rateLimitMap.get(ip) || { count: 0, reset: now + window };
  if (now > entry.reset) { entry.count = 0; entry.reset = now + window; }
  entry.count++;
  rateLimitMap.set(ip, entry);
  return entry.count <= max;
}

const ROUTES = [
  ["GET",  "/health",                    null,         handleHealth],
  ["GET",  "/v1",                        null,         handleInfo],
  ["POST", "/v1/compliance/check",       authenticate, handleCheck],
  ["POST", "/v1/compliance/batch-check", authenticate, handleBatch],
];

async function dispatch(req, res) {
  const url    = (req.url || "/").split("?")[0];
  const method = req.method;
  const ip     = req.socket.remoteAddress;
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  if (method === "OPTIONS") { res.writeHead(204); return res.end(); }
  if (url.startsWith("/v1/compliance") && !rateLimit(ip)) {
    return send(res, 429, { error: "Too Many Requests" });
  }
  for (const [m, path, authFn, handler] of ROUTES) {
    if (m === method && path === url) {
      if (authFn) {
        await new Promise(resolve => authFn(req, res, resolve));
        if (res.writableEnded) return;
      }
      try { await handler(req, res); } catch (err) { send(res, 500, { error: "Internal Server Error" }); }
      return;
    }
  }
  send(res, 404, { error: "Not Found", message: `No route ${method} ${url}` });
}

function createServer() { return http.createServer(dispatch); }
module.exports = { createServer };
