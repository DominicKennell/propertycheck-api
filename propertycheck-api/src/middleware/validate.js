"use strict";

const VALID_PROPERTY_TYPES = ["house", "flat", "maisonette", "bungalow", "studio", "bedsit", "other"];
const VALID_EPC_RATINGS    = ["A", "B", "C", "D", "E", "F", "G"];
const VALID_CERT_STATUSES  = ["valid", "expired", "none", "no_gas", null, undefined];
const VALID_EICR_STATUSES  = ["valid", "expired", "unsatisfactory", "none", null, undefined];
const VALID_LIC_STATUSES   = ["active", "yes", "expired", "none", "no", "unknown", null, undefined];

function isPositiveInt(v) {
  return Number.isInteger(Number(v)) && Number(v) >= 0;
}

function validateCheckRequest(body) {
  const errors = [];
  const w = [];  // warnings (non-fatal)

  // Required: at least one of postcode or local_authority
  if (!body.postcode && !body.local_authority) {
    w.push("postcode and local_authority both absent — compliance analysis will have reduced accuracy");
  }

  // Postcode format (basic UK check)
  if (body.postcode) {
    const clean = body.postcode.replace(/\s/g, "").toUpperCase();
    if (!/^[A-Z]{1,2}\d{1,2}[A-Z]?\d[A-Z]{2}$/.test(clean)) {
      w.push(`postcode '${body.postcode}' does not appear to be a valid UK postcode`);
    }
  }

  // Property type
  if (body.property_type && !VALID_PROPERTY_TYPES.includes(body.property_type)) {
    w.push(`property_type '${body.property_type}' is not recognised. Valid values: ${VALID_PROPERTY_TYPES.join(", ")}`);
  }

  // Occupants / households
  if (body.max_occupants !== undefined && !isPositiveInt(body.max_occupants)) {
    errors.push("max_occupants must be a non-negative integer");
  }
  if (body.households !== undefined && !isPositiveInt(body.households)) {
    errors.push("households must be a non-negative integer");
  }
  if (body.rooms_listed !== undefined && !isPositiveInt(body.rooms_listed)) {
    errors.push("rooms_listed must be a non-negative integer");
  }
  if (body.storeys !== undefined && !isPositiveInt(body.storeys)) {
    errors.push("storeys must be a non-negative integer");
  }

  // EPC
  if (body.epc_rating && !VALID_EPC_RATINGS.includes(body.epc_rating.toUpperCase())) {
    errors.push(`epc_rating must be one of: ${VALID_EPC_RATINGS.join(", ")}`);
  }

  // Cert statuses
  if (body.gas_cert_status !== undefined && !VALID_CERT_STATUSES.includes(body.gas_cert_status)) {
    w.push(`gas_cert_status '${body.gas_cert_status}' not recognised. Valid: valid, expired, none, no_gas`);
  }
  if (body.eicr_status !== undefined && !VALID_EICR_STATUSES.includes(body.eicr_status)) {
    w.push(`eicr_status '${body.eicr_status}' not recognised. Valid: valid, expired, unsatisfactory, none`);
  }
  if (body.selective_licence_status !== undefined && !VALID_LIC_STATUSES.includes(body.selective_licence_status)) {
    w.push(`selective_licence_status '${body.selective_licence_status}' not recognised. Valid: active, expired, none, unknown`);
  }

  return { errors, warnings: w };
}

function validateBatchRequest(body) {
  const errors = [];
  if (!Array.isArray(body.listings)) {
    errors.push("listings must be an array");
    return { errors, warnings: [] };
  }
  if (body.listings.length === 0) {
    errors.push("listings array is empty");
  }
  if (body.listings.length > 1000) {
    errors.push("Maximum 1,000 listings per batch request");
  }
  return { errors, warnings: [] };
}

module.exports = { validateCheckRequest, validateBatchRequest };
