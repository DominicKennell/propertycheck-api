# PropertyCheck Compliance API — Quickstart

## What you have

```
docker-compose.yml     ← the only file you need to run the API
.env.example           ← copy this to .env and set your key
```

## Start in 3 steps

**1. Set your API key**
```bash
cp .env.example .env
# Edit .env and replace "your_api_key_here" with a key of your choosing
# e.g.  API_KEYS=sr_live_a8f3c2e1d9b4
```

**2. Start the container**
```bash
docker compose up -d
```

**3. Verify it's running**
```bash
curl http://localhost:3000/health
# {"status":"ok","version":"1.0.0"}
```

Done. The API is live at `http://localhost:3000`.

---

## Make your first compliance check

```bash
curl -X POST http://localhost:3000/v1/compliance/check \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sr_live_a8f3c2e1d9b4" \
  -d '{
    "postcode": "NG1 1AA",
    "local_authority": "nottingham",
    "max_occupants": 5,
    "households": 3,
    "shared_facilities": true,
    "epc_rating": "D"
  }'
```

**Response:**
```json
{
  "risk_level": "high",
  "likely_hmo": true,
  "licence_required": "mandatory_hmo",
  "selective_licensing_area": true,
  "confidence": 0.86,
  "listing_block_recommended": true,
  "reason_codes": ["MANDATORY_HMO_LIKELY", "SELECTIVE_LICENSING_AREA", "SELECTIVE_LICENCE_UNVERIFIED"],
  "messages": ["5 occupants across 3 households likely triggers mandatory HMO licensing."]
}
```

---

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET`  | `/health` | Health check — no auth required |
| `POST` | `/v1/compliance/check` | Single listing check |
| `POST` | `/v1/compliance/batch-check` | Up to 1,000 listings at once |

All `/v1/` routes require: `Authorization: Bearer <your_api_key>`

---

## Batch check (scan existing listings)

```bash
curl -X POST http://localhost:3000/v1/compliance/batch-check \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sr_live_a8f3c2e1d9b4" \
  -d '{
    "listings": [
      { "listing_id": "L001", "postcode": "NG1 1AA", "local_authority": "nottingham", "max_occupants": 6, "households": 4 },
      { "listing_id": "L002", "postcode": "OX1 3PA", "local_authority": "oxford",     "max_occupants": 2, "households": 1 }
    ]
  }'
```

Returns `processed`, `high_risk_count`, and a `results` array — one entry per listing.

---

## Key request fields

| Field | Type | Description |
|-------|------|-------------|
| `postcode` | string | UK postcode — used for selective licensing zone lookup |
| `local_authority` | string | e.g. `"oxford"`, `"nottingham"`, `"newham"` |
| `max_occupants` | integer | Maximum number of occupants |
| `households` | integer | Number of separate households |
| `shared_facilities` | boolean | Shared kitchen or bathroom |
| `epc_rating` | string | `A`–`G` |
| `gas_cert_status` | string | `valid`, `expired`, `none`, `no_gas` |
| `eicr_status` | string | `valid`, `expired`, `unsatisfactory`, `none` |
| `selective_licence_status` | string | `active`, `expired`, `none`, `unknown` |

Only supply fields you have. Omitted fields are skipped — they reduce confidence but don't inflate risk.

---

## Risk levels

| Level | Meaning | Suggested action |
|-------|---------|-----------------|
| `low` | No issues detected | List normally |
| `medium` | Possible concern — data incomplete | Show informational banner |
| `high` | Likely compliance issue | Request licence proof before listing goes live |
| `critical` | Hard legal barrier detected | Hold listing — require landlord confirmation |

---

## Reason codes

The `reason_codes` array tells you exactly what triggered the risk. Map them to your own UI messages.

Common codes:

| Code | Trigger |
|------|---------|
| `MANDATORY_HMO_LIKELY` | 5+ occupants across 2+ households |
| `ADDITIONAL_HMO_LIKELY` | Local authority additional licensing threshold met |
| `SELECTIVE_LICENSING_AREA` | Postcode is in a designated selective licensing zone |
| `SELECTIVE_LICENCE_UNVERIFIED` | In a selective zone but no licence confirmed |
| `EPC_BELOW_MINIMUM` | EPC rated F or G — unlawful to market without exemption |
| `EPC_MISSING` | No EPC rating supplied |
| `GAS_CERT_MISSING` | No gas safety certificate |
| `DEPOSIT_UNPROTECTED` | Deposit not in an authorised scheme |
| `LOW_CONFIDENCE` | Too few fields to assess reliably |

Full list: see `README.md`.

---

## Stopping / restarting

```bash
docker compose down        # stop
docker compose up -d       # start
docker compose restart     # restart
docker compose logs -f     # live logs
```

---

## Rotating your API key

Edit `.env`, update `API_KEYS`, then restart:
```bash
docker compose restart
```

To support multiple keys simultaneously (e.g. during a rotation):
```
API_KEYS=sr_live_newkey,sr_live_oldkey
```

---

## Support

api@propertycheck.co.uk
