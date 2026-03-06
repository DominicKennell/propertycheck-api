"use strict";

process.env.NODE_ENV = "test";

const assert = require("node:assert/strict");
const http   = require("node:http");

const { evaluate }       = require("./src/rules/engine");
const { checkSelective } = require("./src/data/selective-licensing");

let passed = 0, failed = 0;

function test(name, fn) {
  try   { fn(); console.log(`  ✓ ${name}`); passed++; }
  catch (e) { console.error(`  ✗ ${name}\n    ${e.message}`); failed++; }
}

// ── HTTP helpers ──────────────────────────────────────────────────────────────
function startServer(env = {}) {
  Object.assign(process.env, env);
  // Re-require app fresh so it picks up new NODE_ENV
  delete require.cache[require.resolve("./src/app")];
  delete require.cache[require.resolve("./src/middleware/auth")];
  const { createServer } = require("./src/app");
  return new Promise(resolve => {
    const s = createServer();
    s.listen(0, () => resolve(s));
  });
}

function stopServer(s, restore = {}) {
  return new Promise(resolve => {
    s.close(resolve);
    for (const [k, v] of Object.entries(restore)) {
      if (v === null) delete process.env[k];
      else process.env[k] = v;
    }
  });
}

function req(port, method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const r = http.request(
      { hostname: "127.0.0.1", port, method, path,
        headers: { "Content-Type": "application/json",
                   "Content-Length": data ? Buffer.byteLength(data) : 0,
                   ...headers } },
      res => {
        let buf = "";
        res.on("data", c => buf += c);
        res.on("end", () => {
          try { resolve({ status: res.statusCode, body: JSON.parse(buf) }); }
          catch { resolve({ status: res.statusCode, body: buf }); }
        });
      }
    );
    r.on("error", reject);
    if (data) r.write(data);
    r.end();
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// UNIT TESTS
// ─────────────────────────────────────────────────────────────────────────────

console.log("\nHMO rules");

test("mandatory HMO: 5 occupants, 3 households, shared", () => {
  const r = evaluate({ max_occupants: 5, households: 3, shared_facilities: true });
  assert.equal(r.likely_hmo, true);
  assert.equal(r.licence_required, "mandatory_hmo");
  assert.equal(r.risk_level, "high");
  assert.ok(r.reason_codes.includes("MANDATORY_HMO_LIKELY"));
  assert.equal(r.listing_block_recommended, true);
});

test("not HMO: 2 occupants, 1 household", () => {
  const r = evaluate({ max_occupants: 2, households: 1, shared_facilities: false, epc_rating: "C" });
  assert.equal(r.likely_hmo, false);
  assert.equal(r.licence_required, "none");
  assert.equal(r.risk_level, "low");
});

test("3 households, shared=false — no HMO", () => {
  const r = evaluate({ max_occupants: 4, households: 3, shared_facilities: false, epc_rating: "C" });
  assert.equal(r.likely_hmo, false);
  assert.notEqual(r.licence_required, "mandatory_hmo");
});

test("Oxford additional licensing — 3 households, shared", () => {
  const r = evaluate({ local_authority: "oxford", max_occupants: 3, households: 3, shared_facilities: true, epc_rating: "C" });
  assert.ok(r.likely_hmo);
  assert.ok(["additional_hmo", "mandatory_hmo"].includes(r.licence_required));
  assert.ok(r.reason_codes.includes("ADDITIONAL_HMO_LIKELY"));
});

test("no input — low confidence", () => {
  assert.ok(evaluate({}).confidence < 0.5);
});

console.log("\nSelective licensing");

test("Nottingham — whole authority", () => {
  const r = checkSelective("nottingham", "NG1 1AA");
  assert.equal(r.isSelective, true);
  assert.equal(r.confidence, "high");
});

test("Liverpool L6 — in zone", () => {
  assert.equal(checkSelective("liverpool", "L6 1AA").isSelective, true);
});

test("Liverpool L20 — not in zone", () => {
  assert.equal(checkSelective("liverpool", "L20 1AA").isSelective, false);
});

test("unknown authority — false, medium confidence", () => {
  const r = checkSelective("west barsetshire", "XY1 1ZZ");
  assert.equal(r.isSelective, false);
  assert.equal(r.confidence, "medium");
});

test("selective area, no licence → SELECTIVE_LICENCE_MISSING", () => {
  const r = evaluate({ local_authority: "nottingham", postcode: "NG1 1AA", selective_licence_status: "no" });
  assert.ok(r.reason_codes.includes("SELECTIVE_LICENCE_MISSING"));
  assert.ok(["high", "critical"].includes(r.risk_level));
});

test("selective area, active licence → no block", () => {
  const r = evaluate({ local_authority: "nottingham", postcode: "NG1 1AA", selective_licence_status: "active" });
  assert.equal(r.selective_licence_held, true);
  assert.ok(!r.reason_codes.includes("SELECTIVE_LICENCE_MISSING"));
});

console.log("\nEPC");

test("EPC G, no exemption → critical", () => {
  const r = evaluate({ epc_rating: "G" });
  assert.equal(r.epc_compliant, false);
  assert.equal(r.risk_level, "critical");
  assert.ok(r.reason_codes.includes("EPC_BELOW_MINIMUM"));
});

test("EPC F → high", () => {
  const r = evaluate({ epc_rating: "F" });
  assert.equal(r.epc_compliant, false);
  assert.ok(r.reason_codes.includes("EPC_BELOW_MINIMUM"));
});

test("EPC F, exemption registered → compliant", () => {
  assert.equal(evaluate({ epc_rating: "F", epc_exemption_registered: true }).epc_compliant, true);
});

test("EPC E → compliant, low risk", () => {
  const r = evaluate({ epc_rating: "E" });
  assert.equal(r.epc_compliant, true);
  assert.equal(r.risk_level, "low");
});

test("no EPC → EPC_MISSING", () => {
  assert.ok(evaluate({}).reason_codes.includes("EPC_MISSING"));
});

console.log("\nGas & EICR");

test("no gas cert → GAS_CERT_MISSING", () => {
  const r = evaluate({ gas_cert_status: "none" });
  assert.ok(r.reason_codes.includes("GAS_CERT_MISSING"));
  assert.ok(["high", "critical"].includes(r.risk_level));
});

test("no gas supply → no gas issue", () => {
  assert.ok(!evaluate({ gas_cert_status: "no_gas" }).reason_codes.includes("GAS_CERT_MISSING"));
});

test("valid cert, not given to tenant → GAS_CERT_NOT_SERVED", () => {
  assert.ok(evaluate({ gas_cert_status: "valid", gas_cert_given_to_tenant: false }).reason_codes.includes("GAS_CERT_NOT_SERVED"));
});

test("no EICR → EICR_MISSING", () => {
  assert.ok(evaluate({ eicr_status: "none" }).reason_codes.includes("EICR_MISSING"));
});

test("unsatisfactory EICR → critical", () => {
  const r = evaluate({ eicr_status: "unsatisfactory" });
  assert.ok(r.reason_codes.includes("EICR_UNSATISFACTORY"));
  assert.equal(r.risk_level, "critical");
});

console.log("\nTenancy");

test("deposit not protected → DEPOSIT_UNPROTECTED + possession risk", () => {
  const r = evaluate({ deposit_protected: false });
  assert.ok(r.reason_codes.includes("DEPOSIT_UNPROTECTED"));
  assert.equal(r.possession_risk, true);
});

test("How to Rent not served → HOW_TO_RENT_NOT_SERVED", () => {
  assert.ok(evaluate({ how_to_rent_served: false }).reason_codes.includes("HOW_TO_RENT_NOT_SERVED"));
});

test("RTR not checked → RTR_NOT_CHECKED", () => {
  assert.ok(evaluate({ rtr_checked: false }).reason_codes.includes("RTR_NOT_CHECKED"));
});

console.log("\nConfidence");

test("all key fields → confidence > 0.8", () => {
  const r = evaluate({
    postcode: "OX1 3PA", local_authority: "oxford", property_type: "house",
    max_occupants: 3, households: 2, shared_facilities: true, epc_rating: "C",
  });
  assert.ok(r.confidence > 0.8);
});

test("minimal input → confidence < 0.5", () => {
  assert.ok(evaluate({ max_occupants: 2 }).confidence < 0.5);
});

// ─────────────────────────────────────────────────────────────────────────────
// HTTP ROUTE TESTS — test mode (no auth)
// ─────────────────────────────────────────────────────────────────────────────
async function runHttpTests() {
  const server = await startServer({ NODE_ENV: "test" });
  const port   = server.address().port;
  console.log("\nAPI routes (test mode — no auth)");

  try {
    const health = await req(port, "GET", "/health");
    test("GET /health → 200",              () => assert.equal(health.status, 200));
    test("health body has status:ok",       () => assert.equal(health.body.status, "ok"));

    const check = await req(port, "POST", "/v1/compliance/check", {
      postcode: "NG1 1AA", local_authority: "nottingham",
      max_occupants: 5, households: 3, shared_facilities: true,
      epc_rating: "D", gas_cert_status: "valid", gas_cert_given_to_tenant: true,
      eicr_status: "valid",
    });
    test("POST /check → 200",              () => assert.equal(check.status, 200));
    test("response has risk_level",        () => assert.ok(check.body.risk_level));
    test("response has reason_codes array",() => assert.ok(Array.isArray(check.body.reason_codes)));
    test("response has request_id",        () => assert.ok(check.body.request_id));
    test("response has response_time_ms",  () => assert.equal(typeof check.body.response_time_ms, "number"));

    const invalid = await req(port, "POST", "/v1/compliance/check", { max_occupants: "bad" });
    test("invalid field → 422",            () => assert.equal(invalid.status, 422));

    const batch = await req(port, "POST", "/v1/compliance/batch-check", {
      listings: [
        { listing_id: "A1", postcode: "NG1 1AA", local_authority: "nottingham", max_occupants: 6, households: 4 },
        { listing_id: "A2", postcode: "OX1 3PA", local_authority: "oxford",     max_occupants: 2, households: 1 },
      ],
    });
    test("POST /batch-check → 200",        () => assert.equal(batch.status, 200));
    test("batch processed = 2",            () => assert.equal(batch.body.processed, 2));
    test("batch high_risk_count is number",() => assert.equal(typeof batch.body.high_risk_count, "number"));
    test("batch results.length = 2",       () => assert.equal(batch.body.results.length, 2));

    const emptyBatch = await req(port, "POST", "/v1/compliance/batch-check", { listings: [] });
    test("empty batch → 422",              () => assert.equal(emptyBatch.status, 422));

    const notFound = await req(port, "GET", "/v1/nonexistent");
    test("unknown route → 404",            () => assert.equal(notFound.status, 404));

  } finally {
    await stopServer(server, { NODE_ENV: "test" });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTH TESTS — production mode (auth enforced)
// ─────────────────────────────────────────────────────────────────────────────
async function runAuthTests() {
  const server = await startServer({ NODE_ENV: "production", API_KEYS: "test_valid_key_xyz" });
  const port   = server.address().port;
  console.log("\nAuth (production mode)");

  try {
    const noAuth = await req(port, "POST", "/v1/compliance/check", {});
    test("no auth header → 401",           () => assert.equal(noAuth.status, 401));

    const badKey = await req(port, "POST", "/v1/compliance/check", {},
      { "Authorization": "Bearer wrong" });
    test("bad api key → 401",              () => assert.equal(badKey.status, 401));

    const goodKey = await req(port, "POST", "/v1/compliance/check",
      { epc_rating: "C" }, { "Authorization": "Bearer test_valid_key_xyz" });
    test("valid api key → 200",            () => assert.equal(goodKey.status, 200));

    const healthNoAuth = await req(port, "GET", "/health");
    test("/health — no auth needed → 200", () => assert.equal(healthNoAuth.status, 200));

  } finally {
    await stopServer(server, { NODE_ENV: "test", API_KEYS: null });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// RUNNER
// ─────────────────────────────────────────────────────────────────────────────
runHttpTests()
  .then(() => runAuthTests())
  .then(() => {
    console.log(`\n${"─".repeat(40)}`);
    console.log(`Passed: ${passed}  Failed: ${failed}`);
    process.exit(failed > 0 ? 1 : 0);
  })
  .catch(err => { console.error("Test runner error:", err); process.exit(1); });
