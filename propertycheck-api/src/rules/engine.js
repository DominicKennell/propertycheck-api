"use strict";

const { MANDATORY_HMO, getThresholds } = require("../data/hmo-thresholds");
const { checkSelective }               = require("../data/selective-licensing");
const { EPC_RULES, GAS_SAFETY_RULES, EICR_RULES, ALARM_RULES, RIGHT_TO_RENT_RULES } = require("../data/safety-rules");

// ── Reason code constants ─────────────────────────────────────────────────────
const RC = {
  HMO_OCCUPANCY_THRESHOLD:     "HMO_OCCUPANCY_THRESHOLD",
  MULTIPLE_HOUSEHOLDS:          "MULTIPLE_HOUSEHOLDS",
  MANDATORY_HMO_LIKELY:         "MANDATORY_HMO_LIKELY",
  ADDITIONAL_HMO_LIKELY:        "ADDITIONAL_HMO_LIKELY",
  SHARED_FACILITIES:            "SHARED_FACILITIES",
  HMO_UNCONFIRMED:              "HMO_UNCONFIRMED",
  SELECTIVE_LICENSING_AREA:     "SELECTIVE_LICENSING_AREA",
  SELECTIVE_LICENCE_UNVERIFIED: "SELECTIVE_LICENCE_UNVERIFIED",
  SELECTIVE_LICENCE_EXPIRED:    "SELECTIVE_LICENCE_EXPIRED",
  SELECTIVE_LICENCE_MISSING:    "SELECTIVE_LICENCE_MISSING",
  EPC_BELOW_MINIMUM:            "EPC_BELOW_MINIMUM",
  EPC_MISSING:                  "EPC_MISSING",
  EPC_NEAR_EXPIRY:              "EPC_NEAR_EXPIRY",
  GAS_CERT_MISSING:             "GAS_CERT_MISSING",
  GAS_CERT_EXPIRED:             "GAS_CERT_EXPIRED",
  GAS_CERT_NOT_SERVED:          "GAS_CERT_NOT_SERVED",
  EICR_MISSING:                 "EICR_MISSING",
  EICR_EXPIRED:                 "EICR_EXPIRED",
  EICR_UNSATISFACTORY:          "EICR_UNSATISFACTORY",
  ALARMS_MISSING:               "ALARMS_MISSING",
  RTR_NOT_CHECKED:              "RTR_NOT_CHECKED",
  DEPOSIT_UNPROTECTED:          "DEPOSIT_UNPROTECTED",
  PRESCRIBED_INFO_MISSING:      "PRESCRIBED_INFO_MISSING",
  HOW_TO_RENT_NOT_SERVED:       "HOW_TO_RENT_NOT_SERVED",
  LOW_CONFIDENCE:               "LOW_CONFIDENCE",
};

// ── Risk level helpers ────────────────────────────────────────────────────────
const RISK_ORDER = { low: 0, medium: 1, high: 2, critical: 3 };

function maxRisk(...levels) {
  return levels.reduce((acc, l) => {
    if (!l) return acc;
    return RISK_ORDER[l] > RISK_ORDER[acc] ? l : acc;
  }, "low");
}

// ── Confidence scoring ────────────────────────────────────────────────────────
function computeConfidence(input) {
  const fields = [
    "postcode", "local_authority", "property_type",
    "max_occupants", "households", "shared_facilities",
    "epc_rating",
  ];
  const provided = fields.filter(f => input[f] !== undefined && input[f] !== null);
  return Math.round((provided.length / fields.length) * 100) / 100;
}

// ── HMO rules ─────────────────────────────────────────────────────────────────
function evaluateHMO(input) {
  const result = {
    likelyHMO:         false,
    licenceRequired:   "none",
    riskLevel:         "low",
    reasonCodes:       [],
    messages:          [],
    listingBlockRecommended: false,
  };

  // Resident landlord exemption (Housing Act 2004 s.254)
  // Only applies when landlord lives there AND there are no more than 2 households total.
  // 3+ households = HMO even if landlord is resident.
  const households_check = parseInt(input.households, 10) || 0;
  if (input.landlord_resident === true && households_check <= 2) {
    result.messages.push(
      "Resident landlord exemption applies — landlord-occupied property with one other household is not classified as an HMO."
    );
    return result;
  }

  const persons    = parseInt(input.max_occupants, 10) || 0;
  const households = parseInt(input.households, 10)    || 0;
  const shared     = input.shared_facilities;
  const la         = input.local_authority;
  const thresholds = getThresholds(la);

  // Mandatory HMO check
  const meetsMandatory = persons >= MANDATORY_HMO.minPersons && households >= MANDATORY_HMO.minHouseholds;
  if (meetsMandatory) {
    result.likelyHMO       = true;
    result.licenceRequired = "mandatory_hmo";
    result.riskLevel       = "high";
    result.listingBlockRecommended = true;
    result.reasonCodes.push(RC.MANDATORY_HMO_LIKELY);
    result.messages.push(
      `${persons} occupants across ${households} households likely triggers mandatory HMO licensing (threshold: 5+ persons, 2+ households).`
    );
  }

  // Occupancy without household data
  if (persons >= MANDATORY_HMO.minPersons && !households) {
    result.reasonCodes.push(RC.HMO_OCCUPANCY_THRESHOLD);
    result.messages.push("5 or more occupants indicated. Household composition required to confirm licensing threshold.");
    result.riskLevel = maxRisk(result.riskLevel, "medium");
  }

  // Multiple households without full occupancy data
  if (!meetsMandatory && households >= 2) {
    result.reasonCodes.push(RC.MULTIPLE_HOUSEHOLDS);
    result.messages.push(`${households} households indicated. HMO rules may apply depending on total occupancy and shared facilities.`);
    result.riskLevel = maxRisk(result.riskLevel, "medium");
  }

  // Shared facilities signal
  if (shared && households >= 2 && !meetsMandatory) {
    result.likelyHMO = true;
    result.reasonCodes.push(RC.SHARED_FACILITIES);
    result.messages.push("Shared facilities with multiple households — property likely meets HMO definition.");
    result.riskLevel = maxRisk(result.riskLevel, "medium");
  }

  // Additional licensing check — shared must be explicitly true, or not provided
  if (
    !meetsMandatory &&
    thresholds.additionalThreshold !== null &&
    households >= thresholds.additionalThreshold &&
    shared !== false  // fire unless caller explicitly said no shared facilities
  ) {
    if (result.licenceRequired === "none") result.licenceRequired = "additional_hmo";
    result.likelyHMO = true;
    result.riskLevel = maxRisk(result.riskLevel, "medium");
    result.reasonCodes.push(RC.ADDITIONAL_HMO_LIKELY);
    result.messages.push(
      `${la || "This authority"} has an additional HMO licensing scheme. ${households >= thresholds.additionalThreshold ? `${households} households may trigger the local threshold.` : ""} ${thresholds.notes}`
    );
  }

  return result;
}

// ── Selective licensing rules ─────────────────────────────────────────────────
function evaluateSelective(input) {
  const result = { riskLevel: "low", reasonCodes: [], messages: [], licenceRequired: "none" };

  const sel = checkSelective(input.local_authority, input.postcode);

  if (sel.isSelective === true) {
    result.licenceRequired = "selective";
    result.reasonCodes.push(RC.SELECTIVE_LICENSING_AREA);
    result.messages.push(sel.notes);

    const licStatus = input.selective_licence_status;
    if (!licStatus || licStatus === "unknown") {
      result.riskLevel = "high";
      result.reasonCodes.push(RC.SELECTIVE_LICENCE_UNVERIFIED);
      result.messages.push("Selective licence status not confirmed. Letting without a valid licence carries civil penalties.");
    } else if (licStatus === "expired") {
      result.riskLevel = "high";
      result.reasonCodes.push(RC.SELECTIVE_LICENCE_EXPIRED);
      result.messages.push("Selective licence has expired. Renew immediately — letting without a valid licence is a civil offence.");
    } else if (licStatus === "none" || licStatus === "no") {
      result.riskLevel = "critical";
      result.reasonCodes.push(RC.SELECTIVE_LICENCE_MISSING);
      result.messages.push("No selective licence held. Apply immediately. Civil penalty up to £30,000.");
    } else if (licStatus === "active" || licStatus === "yes") {
      result.riskLevel = "low";
      result.messages.push("Selective licence confirmed active.");
    }
  } else if (sel.isSelective === null) {
    result.riskLevel = "low";
    result.reasonCodes.push(RC.SELECTIVE_LICENCE_UNVERIFIED);
    result.messages.push(sel.notes);
  }

  return result;
}

// ── EPC rules ─────────────────────────────────────────────────────────────────
function evaluateEPC(input) {
  const result = { riskLevel: "low", reasonCodes: [], messages: [] };

  if (!input.epc_rating) {
    result.riskLevel = "medium";
    result.reasonCodes.push(RC.EPC_MISSING);
    result.messages.push("No EPC rating provided. An EPC is required before marketing any rental property.");
    return result;
  }

  const epcResult = EPC_RULES.evaluate(input.epc_rating, input.epc_exemption_registered);
  result.riskLevel = epcResult.riskLevel;
  result.messages.push(epcResult.message);
  if (!epcResult.compliant) {
    result.reasonCodes.push(RC.EPC_BELOW_MINIMUM);
  }

  return result;
}

// ── Safety obligation rules ───────────────────────────────────────────────────
// Only evaluate a safety field when it was explicitly provided.
// Undefined = not supplied by caller; evaluate as unknown, not as missing.
function evaluateSafety(input) {
  const result = { riskLevel: "low", reasonCodes: [], messages: [] };

  // Gas — only evaluate if gas_cert_status was provided
  if (input.gas_cert_status !== undefined) {
    const gas = GAS_SAFETY_RULES.evaluate(input.gas_cert_status, input.gas_cert_given_to_tenant);
    result.riskLevel = maxRisk(result.riskLevel, gas.riskLevel);
    result.messages.push(gas.message);
    if (!gas.compliant) {
      result.reasonCodes.push(
        input.gas_cert_status === "expired" ? RC.GAS_CERT_EXPIRED
          : input.gas_cert_status === "valid" ? RC.GAS_CERT_NOT_SERVED
          : RC.GAS_CERT_MISSING
      );
    }
  }

  // EICR — only evaluate if eicr_status was provided
  if (input.eicr_status !== undefined) {
    const eicr = EICR_RULES.evaluate(input.eicr_status, input.eicr_given_to_tenant);
    result.riskLevel = maxRisk(result.riskLevel, eicr.riskLevel);
    result.messages.push(eicr.message);
    if (!eicr.compliant) {
      result.reasonCodes.push(
        input.eicr_status === "expired"          ? RC.EICR_EXPIRED
          : input.eicr_status === "unsatisfactory" ? RC.EICR_UNSATISFACTORY
          : RC.EICR_MISSING
      );
    }
  }

  // Alarms — only evaluate if explicitly set to false/none
  if (input.smoke_alarms !== undefined || input.co_alarms !== undefined) {
    const alarms = ALARM_RULES.evaluate(input.smoke_alarms, input.co_alarms);
    if (!alarms.compliant) {
      result.riskLevel = maxRisk(result.riskLevel, "high");
      result.reasonCodes.push(RC.ALARMS_MISSING);
      result.messages.push(...alarms.messages);
    }
  }

  // Right to Rent — only evaluate if rtr_checked was provided
  if (input.rtr_checked !== undefined) {
    const rtr = RIGHT_TO_RENT_RULES.evaluate(input.rtr_checked);
    result.riskLevel = maxRisk(result.riskLevel, rtr.riskLevel);
    result.messages.push(rtr.message);
    if (!rtr.compliant) result.reasonCodes.push(RC.RTR_NOT_CHECKED);
  }

  return result;
}

// ── Tenancy obligations ───────────────────────────────────────────────────────
function evaluateTenancy(input) {
  const result = { riskLevel: "low", reasonCodes: [], messages: [], possessionRisk: false };

  // Deposit
  if (input.deposit_protected === false || input.deposit_protected === "no") {
    result.riskLevel = "high";
    result.reasonCodes.push(RC.DEPOSIT_UNPROTECTED);
    result.messages.push("Deposit not protected in a government-authorised scheme. Tenant can apply for compensation of 1–3x the deposit. Affects ability to serve Section 21 notice.");
    result.possessionRisk = true;
  }

  // Prescribed information
  if (input.prescribed_info_served === false || input.prescribed_info_served === "no") {
    result.riskLevel = maxRisk(result.riskLevel, "medium");
    result.reasonCodes.push(RC.PRESCRIBED_INFO_MISSING);
    result.messages.push("Prescribed information for deposit not served within 30 days. Can limit or delay certain possession routes.");
    result.possessionRisk = true;
  }

  // How to Rent
  if (input.how_to_rent_served === false || input.how_to_rent_served === "no") {
    result.riskLevel = maxRisk(result.riskLevel, "medium");
    result.reasonCodes.push(RC.HOW_TO_RENT_NOT_SERVED);
    result.messages.push("How to Rent guide not served. Required at start of tenancy and on each renewal. Missing document can limit or delay certain possession routes.");
    result.possessionRisk = true;
  }

  return result;
}

// ── Master evaluate function ──────────────────────────────────────────────────
function evaluate(input) {
  const hmo       = evaluateHMO(input);
  const selective = evaluateSelective(input);
  const epc       = evaluateEPC(input);
  const safety    = evaluateSafety(input);
  const tenancy   = evaluateTenancy(input);
  const confidence = computeConfidence(input);

  // Aggregate
  const overallRisk = maxRisk(
    hmo.riskLevel,
    selective.riskLevel,
    epc.riskLevel,
    safety.riskLevel,
    tenancy.riskLevel,
  );

  // Deduplicate reason codes
  const reasonCodes = [
    ...new Set([
      ...hmo.reasonCodes,
      ...selective.reasonCodes,
      ...epc.reasonCodes,
      ...safety.reasonCodes,
      ...tenancy.reasonCodes,
    ])
  ];

  if (confidence < 0.4) reasonCodes.push(RC.LOW_CONFIDENCE);

  // Determine primary licence required (most restrictive wins)
  const licOrder = { none: 0, additional_hmo: 1, selective: 1, mandatory_hmo: 2 };
  const licRequired = [hmo.licenceRequired, selective.licenceRequired]
    .reduce((a, b) => (licOrder[b] > licOrder[a] ? b : a), "none");

  return {
    risk_level:                overallRisk,
    likely_hmo:                hmo.likelyHMO,
    licence_required:          licRequired,
    selective_licensing_area:  selective.reasonCodes.includes(RC.SELECTIVE_LICENSING_AREA),
    selective_licence_held:    input.selective_licence_status === "active" || input.selective_licence_status === "yes"
                                 ? true
                                 : input.selective_licence_status
                                   ? false
                                   : null,
    epc_compliant:             !epc.reasonCodes.length,
    possession_risk:           tenancy.possessionRisk,
    confidence,
    listing_block_recommended: hmo.listingBlockRecommended || overallRisk === "critical",
    reason_codes:              reasonCodes,
    messages:                  [
      ...hmo.messages,
      ...selective.messages,
      ...epc.messages,
      ...safety.messages,
      ...tenancy.messages,
    ].filter(Boolean),
    checked_at:                new Date().toISOString(),
  };
}

module.exports = { evaluate, evaluateHMO, evaluateSelective, evaluateEPC, evaluateSafety, evaluateTenancy, RC };