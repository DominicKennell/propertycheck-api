/**
 * EPC and safety obligation rules for England.
 */

// ── EPC / MEES ───────────────────────────────────────────────────────────────
const EPC_RULES = {
  minimumRating:        "E",          // Below E = unlawful unless exempt
  proposedMinimum:      "C",          // Proposed future standard (not yet law)
  proposedDate:         "2030-01-01", // Indicative — subject to change
  validityYears:        10,
  enforcementBody:      "Local authority trading standards",
  maxPenalty:           30000,        // £30,000 per breach
  exemptionRegister:    "https://prsregister.beis.gov.uk",
  exemptionCategories: [
    "all_relevant_improvements_made",
    "high_cost_exemption",
    "wall_insulation_exemption",
    "third_party_consent_refused",
    "devaluation_exemption",
    "new_landlord_temporary",
    "property_characteristics",
  ],

  /**
   * Evaluate an EPC rating.
   * @param {string} rating - A, B, C, D, E, F, G
   * @param {boolean} exemptionRegistered
   * @returns {{ compliant: bool, riskLevel: string, message: string }}
   */
  evaluate(rating, exemptionRegistered = false) {
    if (!rating) {
      return { compliant: null, riskLevel: "medium", message: "No EPC rating provided. An EPC is required before marketing." };
    }
    const r = rating.toUpperCase();
    const belowMinimum = ["F", "G"].includes(r);
    if (belowMinimum && !exemptionRegistered) {
      return {
        compliant:   false,
        riskLevel:   r === "G" ? "critical" : "high",
        message:     `EPC rating ${r} is below the minimum required standard (E) under MEES. High enforcement risk unless a valid exemption is registered on the PRS Exemptions Register.`,
      };
    }
    if (belowMinimum && exemptionRegistered) {
      return { compliant: true, riskLevel: "low", message: `EPC rating ${r} — registered exemption in place. Maintain exemption records.` };
    }
    if (r === "E") {
      return { compliant: true, riskLevel: "low", message: "EPC rating E — meets minimum standard. Note proposed uplift to C (proposed 2030, not yet law)." };
    }
    return { compliant: true, riskLevel: "low", message: `EPC rating ${r} — compliant.` };
  },
};

// ── Gas Safety ───────────────────────────────────────────────────────────────
const GAS_SAFETY_RULES = {
  renewalMonths:     12,
  giveToTenantDays:  28,
  legislation:       "Gas Safety (Installation and Use) Regulations 1998",
  maxPenalty:        "Unlimited (criminal offence)",

  evaluate(status, givenToTenant = null) {
    if (status === "no_gas") return { compliant: true, riskLevel: "low", message: "No gas supply — gas safety certificate not required." };
    if (!status || status === "none") {
      return { compliant: false, riskLevel: "critical", message: "No gas safety certificate. Annual certificate required from a Gas Safe registered engineer. Criminal offence to let without one." };
    }
    if (status === "expired") {
      return { compliant: false, riskLevel: "critical", message: "Gas safety certificate has expired. Renew immediately — criminal liability applies." };
    }
    if (status === "valid" && givenToTenant === false) {
      return { compliant: false, riskLevel: "high", message: "Valid gas certificate but copy not provided to tenant within 28 days. Serve immediately and retain proof." };
    }
    return { compliant: true, riskLevel: "low", message: "Gas safety certificate valid and served to tenant." };
  },
};

// ── EICR ─────────────────────────────────────────────────────────────────────
const EICR_RULES = {
  validityYears:     5,
  legislation:       "Electrical Safety Standards in the Private Rented Sector (England) Regulations 2020",
  giveToTenantDays:  28,
  maxPenalty:        30000,

  evaluate(status, givenToTenant = null) {
    if (!status || status === "none") {
      return { compliant: false, riskLevel: "high", message: "No EICR. Electrical inspection required every 5 years by a qualified electrician. Civil penalty up to £30,000." };
    }
    if (status === "expired") {
      return { compliant: false, riskLevel: "high", message: "EICR has expired. Commission a new inspection immediately." };
    }
    if (status === "unsatisfactory") {
      return { compliant: false, riskLevel: "critical", message: "EICR is unsatisfactory. Remedial works must be completed within 28 days (or sooner if specified)." };
    }
    if (status === "valid" && givenToTenant === false) {
      return { compliant: false, riskLevel: "medium", message: "Valid EICR but copy not provided to tenant. Serve within 28 days of inspection." };
    }
    return { compliant: true, riskLevel: "low", message: "EICR valid." };
  },
};

// ── Smoke & CO Alarms ────────────────────────────────────────────────────────
const ALARM_RULES = {
  legislation:    "Smoke and Carbon Monoxide Alarm (Amendment) Regulations 2022",
  requirements: {
    smoke:  "Every storey with living accommodation",
    co:     "Every room with fixed combustion appliance (excluding gas cookers) and any room with a solid fuel appliance",
  },

  evaluate(smokeAlarms, coAlarms) {
    const issues = [];
    if (smokeAlarms === false || smokeAlarms === "none") {
      issues.push("Smoke alarms required on every storey with living accommodation.");
    }
    if (coAlarms === false || coAlarms === "none") {
      issues.push("Carbon monoxide alarms required in rooms with fixed combustion appliances.");
    }
    if (issues.length) {
      return { compliant: false, riskLevel: "high", messages: issues };
    }
    return { compliant: true, riskLevel: "low", messages: [] };
  },
};

// ── Right to Rent ────────────────────────────────────────────────────────────
const RIGHT_TO_RENT_RULES = {
  legislation:  "Immigration Act 2014 (as amended)",
  requirement:  "Check all adults aged 18+ have the right to rent in England before granting tenancy",
  penalties:    "Civil penalties per occupant (see gov.uk for current figures). Criminal liability if knowingly letting to someone without the right to rent.",

  evaluate(checked) {
    if (checked === false || checked === "no") {
      return { compliant: false, riskLevel: "high", message: "Right to Rent checks not confirmed. Required for all adults before tenancy commences. Civil penalties apply per occupant." };
    }
    return { compliant: true, riskLevel: "low", message: "Right to Rent checks confirmed." };
  },
};

module.exports = { EPC_RULES, GAS_SAFETY_RULES, EICR_RULES, ALARM_RULES, RIGHT_TO_RENT_RULES };
