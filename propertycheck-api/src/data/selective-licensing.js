"use strict";

/**
 * Selective licensing designations — England.
 *
 * Housing Act 2004 s.80. Requires ALL private rented properties in a
 * designated area to be licensed, not just HMOs.
 *
 * wholeAuthority: true = entire LA covered
 * postcodeDistricts: specific outward codes where partial coverage applies
 * expiryDate: ISO date when scheme ends (null = ongoing / unknown expiry)
 *
 * Data current as of mid-2025. Schemes are added, extended and expired
 * regularly — verify with individual councils before relying on this data.
 */

const SELECTIVE_AREAS = {

  // ── WHOLE AUTHORITY COVERAGE ───────────────────────────────────────────────
  "nottingham": {
    wholeAuthority: true,
    postcodeDistricts: [],
    expiryDate: "2028-08-01",
    notes: "City-wide selective licensing. All private rented properties require a licence.",
  },
  "salford": {
    wholeAuthority: true,
    postcodeDistricts: [],
    expiryDate: null,
    notes: "Selective licensing across the whole city.",
  },
  "newham": {
    wholeAuthority: true,
    postcodeDistricts: [],
    expiryDate: null,
    notes: "Borough-wide selective and additional licensing.",
  },
  "waltham forest": {
    wholeAuthority: true,
    postcodeDistricts: [],
    expiryDate: null,
    notes: "Borough-wide selective licensing.",
  },
  "barking and dagenham": {
    wholeAuthority: true,
    postcodeDistricts: [],
    expiryDate: null,
    notes: "Borough-wide selective licensing.",
  },
  "brent": {
    wholeAuthority: true,
    postcodeDistricts: [],
    expiryDate: null,
    notes: "Borough-wide selective licensing scheme.",
  },
  "harrow": {
    wholeAuthority: true,
    postcodeDistricts: [],
    expiryDate: null,
    notes: "Borough-wide selective licensing.",
  },

  // ── LONDON — PARTIAL COVERAGE ─────────────────────────────────────────────
  "southwark": {
    wholeAuthority: false,
    postcodeDistricts: ["SE1", "SE5", "SE15", "SE16", "SE17", "SE22", "SE14"],
    expiryDate: null,
    notes: "Selective licensing in designated Southwark wards.",
  },
  "croydon": {
    wholeAuthority: false,
    postcodeDistricts: ["CR0", "CR7", "CR4"],
    expiryDate: null,
    notes: "Selective licensing in parts of Croydon.",
  },
  "lambeth": {
    wholeAuthority: false,
    postcodeDistricts: ["SW2", "SW4", "SW9", "SE24", "SE27", "SE5"],
    expiryDate: null,
    notes: "Selective licensing in designated Lambeth wards.",
  },
  "lewisham": {
    wholeAuthority: false,
    postcodeDistricts: ["SE4", "SE6", "SE8", "SE13", "SE14", "SE23"],
    expiryDate: null,
    notes: "Selective licensing in designated Lewisham wards.",
  },
  "enfield": {
    wholeAuthority: false,
    postcodeDistricts: ["EN1", "EN3", "N9", "N18"],
    expiryDate: null,
    notes: "Selective licensing in designated Enfield wards.",
  },
  "haringey": {
    wholeAuthority: false,
    postcodeDistricts: ["N15", "N17", "N22", "N8"],
    expiryDate: null,
    notes: "Selective licensing in designated Haringey wards.",
  },
  "redbridge": {
    wholeAuthority: false,
    postcodeDistricts: ["IG1", "IG2", "IG3", "IG4", "IG6", "E11", "E12"],
    expiryDate: null,
    notes: "Selective licensing in designated Redbridge areas.",
  },
  "hounslow": {
    wholeAuthority: false,
    postcodeDistricts: ["TW3", "TW4", "TW5", "TW13", "TW14"],
    expiryDate: null,
    notes: "Selective licensing in designated Hounslow wards.",
  },
  "ealing": {
    wholeAuthority: false,
    postcodeDistricts: ["UB1", "UB2", "W7", "W13", "UB6"],
    expiryDate: null,
    notes: "Selective licensing in designated Ealing areas.",
  },

  // ── NORTH WEST ────────────────────────────────────────────────────────────
  "liverpool": {
    wholeAuthority: false,
    postcodeDistricts: ["L3", "L4", "L5", "L6", "L7", "L8", "L11", "L13", "L14", "L15", "L17"],
    expiryDate: null,
    notes: "Selective licensing in designated wards. High student/HMO concentration areas.",
  },
  "manchester": {
    wholeAuthority: false,
    postcodeDistricts: ["M14", "M13", "M15", "M16", "M8", "M9", "M40"],
    expiryDate: null,
    notes: "Selective licensing in designated Manchester wards. Check with council for current designations.",
  },
  "bolton": {
    wholeAuthority: false,
    postcodeDistricts: ["BL1", "BL3", "BL4"],
    expiryDate: null,
    notes: "Selective licensing in parts of Bolton.",
  },
  "oldham": {
    wholeAuthority: false,
    postcodeDistricts: ["OL1", "OL4", "OL8", "OL9"],
    expiryDate: null,
    notes: "Selective licensing in designated Oldham areas.",
  },
  "rochdale": {
    wholeAuthority: false,
    postcodeDistricts: ["OL11", "OL12", "OL16"],
    expiryDate: null,
    notes: "Selective licensing in designated Rochdale areas.",
  },
  "blackburn with darwen": {
    wholeAuthority: false,
    postcodeDistricts: ["BB1", "BB2"],
    expiryDate: null,
    notes: "Selective licensing in designated areas.",
  },
  "pendle": {
    wholeAuthority: false,
    postcodeDistricts: ["BB9", "BB8"],
    expiryDate: null,
    notes: "Selective licensing in parts of Pendle.",
  },

  // ── YORKSHIRE ─────────────────────────────────────────────────────────────
  "leeds": {
    wholeAuthority: false,
    postcodeDistricts: ["LS6", "LS4", "LS28", "LS13", "LS12", "LS11"],
    expiryDate: null,
    notes: "Selective licensing in student and HMO concentration areas. Headingley, Hyde Park, Burley.",
  },
  "sheffield": {
    wholeAuthority: false,
    postcodeDistricts: ["S1", "S2", "S3", "S4", "S5", "S6", "S10", "S11", "S13"],
    expiryDate: null,
    notes: "Selective licensing in high-deprivation and high-density rental wards.",
  },
  "hull": {
    wholeAuthority: false,
    postcodeDistricts: ["HU2", "HU3", "HU4", "HU5", "HU6", "HU8", "HU9"],
    expiryDate: null,
    notes: "Selective licensing in designated Hull areas.",
  },
  "kingston upon hull": {
    wholeAuthority: false,
    postcodeDistricts: ["HU2", "HU3", "HU4", "HU5", "HU6", "HU8", "HU9"],
    expiryDate: null,
    notes: "Selective licensing in designated areas.",
  },
  "bradford": {
    wholeAuthority: false,
    postcodeDistricts: ["BD1", "BD3", "BD4", "BD5", "BD7", "BD8"],
    expiryDate: null,
    notes: "Selective licensing in designated Bradford wards.",
  },
  "kirklees": {
    wholeAuthority: false,
    postcodeDistricts: ["HD1", "HD2", "HD3", "WF12", "WF13"],
    expiryDate: null,
    notes: "Selective licensing in parts of Kirklees.",
  },
  "doncaster": {
    wholeAuthority: false,
    postcodeDistricts: ["DN1", "DN2", "DN4"],
    expiryDate: null,
    notes: "Selective licensing in designated Doncaster areas.",
  },
  "rotherham": {
    wholeAuthority: false,
    postcodeDistricts: ["S60", "S61", "S62", "S63", "S65"],
    expiryDate: null,
    notes: "Selective licensing in designated Rotherham areas.",
  },

  // ── NORTH EAST ────────────────────────────────────────────────────────────
  "sunderland": {
    wholeAuthority: false,
    postcodeDistricts: ["SR1", "SR2", "SR4", "SR5", "SR6"],
    expiryDate: null,
    notes: "Selective licensing in designated areas.",
  },
  "middlesbrough": {
    wholeAuthority: false,
    postcodeDistricts: ["TS1", "TS3", "TS4", "TS5"],
    expiryDate: null,
    notes: "Selective licensing in designated wards.",
  },
  "gateshead": {
    wholeAuthority: false,
    postcodeDistricts: ["NE8", "NE9", "NE10"],
    expiryDate: null,
    notes: "Selective licensing in designated Gateshead areas.",
  },
  "hartlepool": {
    wholeAuthority: false,
    postcodeDistricts: ["TS24", "TS25", "TS26"],
    expiryDate: null,
    notes: "Selective licensing in designated Hartlepool areas.",
  },
  "county durham": {
    wholeAuthority: false,
    postcodeDistricts: ["DH1", "DH4", "SR7", "SR8"],
    expiryDate: null,
    notes: "Selective licensing in designated County Durham areas.",
  },

  // ── MIDLANDS ──────────────────────────────────────────────────────────────
  "birmingham": {
    wholeAuthority: false,
    postcodeDistricts: ["B5", "B6", "B7", "B8", "B9", "B10", "B11", "B12", "B19", "B21", "B18", "B20"],
    expiryDate: null,
    notes: "Selective licensing in designated wards. Check council for current designations.",
  },
  "wolverhampton": {
    wholeAuthority: false,
    postcodeDistricts: ["WV1", "WV2", "WV10", "WV11"],
    expiryDate: null,
    notes: "Selective licensing in designated Wolverhampton areas.",
  },
  "walsall": {
    wholeAuthority: false,
    postcodeDistricts: ["WS1", "WS2", "WS3"],
    expiryDate: null,
    notes: "Selective licensing in designated Walsall areas.",
  },
  "sandwell": {
    wholeAuthority: false,
    postcodeDistricts: ["B64", "B65", "B66", "B67", "B68", "B69", "B70", "B71"],
    expiryDate: null,
    notes: "Selective licensing in designated Sandwell areas.",
  },
  "coventry": {
    wholeAuthority: false,
    postcodeDistricts: ["CV1", "CV2", "CV6"],
    expiryDate: null,
    notes: "Selective licensing in designated Coventry wards.",
  },
  "stoke-on-trent": {
    wholeAuthority: false,
    postcodeDistricts: ["ST1", "ST4", "ST6"],
    expiryDate: null,
    notes: "Selective licensing in designated Stoke areas.",
  },
  "derby": {
    wholeAuthority: false,
    postcodeDistricts: ["DE1", "DE22", "DE23"],
    expiryDate: null,
    notes: "Selective licensing in designated Derby areas.",
  },
  "lincoln": {
    wholeAuthority: false,
    postcodeDistricts: ["LN1", "LN2", "LN5"],
    expiryDate: null,
    notes: "Selective licensing in designated Lincoln areas.",
  },
  "city of lincoln": {
    wholeAuthority: false,
    postcodeDistricts: ["LN1", "LN2", "LN5"],
    expiryDate: null,
    notes: "Selective licensing in designated areas.",
  },

  // ── EAST ──────────────────────────────────────────────────────────────────
  "ipswich": {
    wholeAuthority: false,
    postcodeDistricts: ["IP1", "IP2", "IP3", "IP4"],
    expiryDate: null,
    notes: "Selective licensing in designated Ipswich areas.",
  },
  "luton": {
    wholeAuthority: false,
    postcodeDistricts: ["LU1", "LU2", "LU3"],
    expiryDate: null,
    notes: "Selective licensing in designated Luton areas.",
  },

  // ── SOUTH ─────────────────────────────────────────────────────────────────
  "bristol": {
    wholeAuthority: false,
    postcodeDistricts: ["BS2", "BS3", "BS5", "BS6"],
    expiryDate: null,
    notes: "Selective licensing in parts of east and central Bristol.",
  },
  "bournemouth christchurch and poole": {
    wholeAuthority: false,
    postcodeDistricts: ["BH1", "BH5", "BH6", "BH7", "BH8", "BH9"],
    expiryDate: null,
    notes: "Selective licensing in designated BCP Council areas.",
  },
  "portsmouth": {
    wholeAuthority: false,
    postcodeDistricts: ["PO1", "PO2", "PO3", "PO4", "PO5"],
    expiryDate: null,
    notes: "Selective licensing in designated Portsmouth areas.",
  },
  "southampton": {
    wholeAuthority: false,
    postcodeDistricts: ["SO14", "SO15", "SO16", "SO17", "SO18"],
    expiryDate: null,
    notes: "Selective licensing in designated Southampton areas.",
  },

  // ── DEFAULT ────────────────────────────────────────────────────────────────
  "_default": {
    wholeAuthority: false,
    postcodeDistricts: [],
    expiryDate: null,
    notes: "No known selective licensing scheme. Verify with the local authority.",
  },
};

function extractDistrict(postcode) {
  if (!postcode) return null;
  const norm = postcode.trim().toUpperCase().replace(/\s+/g, " ");
  const spaceIdx = norm.indexOf(" ");
  if (spaceIdx > 0) return norm.slice(0, spaceIdx);
  const match = norm.match(/^([A-Z]{1,2}\d{1,2}[A-Z]?)\d[A-Z]{2}$/);
  return match ? match[1] : null;
}

function checkSelective(localAuthority, postcode) {
  if (!localAuthority) {
    return { isSelective: false, confidence: "low", notes: "No local authority provided — cannot determine selective licensing status." };
  }

  const key = localAuthority.toLowerCase().trim();
  const scheme = SELECTIVE_AREAS[key];

  if (!scheme) {
    return { isSelective: false, confidence: "medium", notes: "No selective licensing scheme found for this authority. Verify with council." };
  }

  if (scheme.wholeAuthority) {
    if (scheme.expiryDate && new Date(scheme.expiryDate) < new Date()) {
      return { isSelective: false, confidence: "high", notes: `Selective licensing scheme expired ${scheme.expiryDate}. Check for renewal.` };
    }
    return { isSelective: true, confidence: "high", notes: scheme.notes };
  }

  const district = extractDistrict(postcode);
  if (!district) {
    return { isSelective: null, confidence: "low", notes: "Postcode required to determine selective licensing status in this authority." };
  }

  const inZone = scheme.postcodeDistricts.includes(district);
  return {
    isSelective: inZone,
    confidence:  inZone ? "high" : "medium",
    notes:       inZone
      ? `${district} is within a selective licensing zone. ${scheme.notes}`
      : `${district} does not appear to be in a designated selective licensing zone for ${localAuthority}. Verify with council.`,
  };
}

module.exports = { SELECTIVE_AREAS, checkSelective, extractDistrict };