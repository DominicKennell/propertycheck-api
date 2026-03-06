"use strict";

/**
 * HMO licensing thresholds by local authority — England.
 *
 * Mandatory HMO: England-wide 5+ persons, 2+ households (Housing Act 2004 s.64)
 * Additional licensing: council discretion — lower thresholds where marked.
 *
 * additionalThreshold: minimum households to trigger additional scheme (null = no scheme)
 * additionalPersons:   minimum persons for additional scheme (defaults to 3 if null)
 *
 * DATA NOTES:
 * - Schemes are subject to change. Verify with individual councils.
 * - "designated areas" = scheme applies in specific wards only, not borough-wide.
 * - Last reviewed: 2025
 */

const HMO_THRESHOLDS = {

  // ── LONDON BOROUGHS ────────────────────────────────────────────────────────
  "barking and dagenham":       { additionalThreshold: 3, notes: "Borough-wide additional licensing scheme in force." },
  "barnet":                     { additionalThreshold: null, notes: "No additional scheme. Mandatory HMO licensing only." },
  "bexley":                     { additionalThreshold: null, notes: "No additional scheme." },
  "brent":                      { additionalThreshold: 3, notes: "Additional scheme in force across the borough." },
  "bromley":                    { additionalThreshold: null, notes: "No additional scheme." },
  "camden":                     { additionalThreshold: 3, notes: "Additional scheme in designated areas." },
  "city of london":             { additionalThreshold: 3, notes: "Additional scheme borough-wide." },
  "croydon":                    { additionalThreshold: 3, notes: "Additional scheme in designated areas." },
  "ealing":                     { additionalThreshold: 3, notes: "Additional scheme in designated areas." },
  "enfield":                    { additionalThreshold: 3, notes: "Additional scheme in designated areas." },
  "greenwich":                  { additionalThreshold: 3, notes: "Additional scheme in designated areas." },
  "hackney":                    { additionalThreshold: 3, notes: "Borough-wide additional licensing." },
  "hammersmith and fulham":     { additionalThreshold: 3, notes: "Additional scheme in force." },
  "haringey":                   { additionalThreshold: 3, notes: "Borough-wide additional licensing." },
  "harrow":                     { additionalThreshold: null, notes: "No additional scheme." },
  "havering":                   { additionalThreshold: null, notes: "No additional scheme." },
  "hillingdon":                 { additionalThreshold: null, notes: "No additional scheme." },
  "hounslow":                   { additionalThreshold: 3, notes: "Additional scheme in force." },
  "islington":                  { additionalThreshold: 3, notes: "Borough-wide additional licensing." },
  "kensington and chelsea":     { additionalThreshold: 3, notes: "Additional scheme in designated areas." },
  "kingston upon thames":       { additionalThreshold: null, notes: "No additional scheme." },
  "lambeth":                    { additionalThreshold: 3, notes: "Additional scheme in parts of borough." },
  "lewisham":                   { additionalThreshold: 3, notes: "Borough-wide additional licensing." },
  "merton":                     { additionalThreshold: null, notes: "No additional scheme." },
  "newham":                     { additionalThreshold: 3, notes: "Borough-wide additional and selective licensing." },
  "redbridge":                  { additionalThreshold: 3, notes: "Additional scheme in designated areas." },
  "richmond upon thames":       { additionalThreshold: null, notes: "No additional scheme." },
  "southwark":                  { additionalThreshold: 3, notes: "Additional scheme in designated wards." },
  "sutton":                     { additionalThreshold: null, notes: "No additional scheme." },
  "tower hamlets":              { additionalThreshold: 3, notes: "Borough-wide additional licensing." },
  "waltham forest":             { additionalThreshold: 3, notes: "Borough-wide additional licensing." },
  "wandsworth":                 { additionalThreshold: 3, notes: "Additional scheme in designated areas." },
  "westminster":                { additionalThreshold: 3, notes: "Additional scheme in designated areas." },

  // ── STUDENT CITIES — SOUTH ─────────────────────────────────────────────────
  "oxford":                     { additionalThreshold: 3, notes: "City-wide additional licensing. High HMO concentration around Cowley, Jericho, Headington." },
  "cambridge":                  { additionalThreshold: null, notes: "No additional scheme. Mandatory HMO only. High student density in CB1–CB4." },
  "brighton and hove":          { additionalThreshold: 3, notes: "Additional scheme in designated areas including Hanover, Moulsecoomb, Bevendean." },
  "portsmouth":                 { additionalThreshold: 3, notes: "Additional scheme in force. High student HMO density around Southsea." },
  "southampton":                { additionalThreshold: 3, notes: "Additional scheme in designated areas including Bevois, Bargate, Freemantle." },
  "exeter":                     { additionalThreshold: null, notes: "No additional scheme. Mandatory HMO only. Check selective licensing in St James area." },
  "bath and north east somerset":{ additionalThreshold: 3, notes: "Additional scheme in designated areas. High student concentration in Oldfield Park, Bear Flat." },
  "reading":                    { additionalThreshold: 3, notes: "Additional scheme in designated areas including Redlands, Park." },
  "guildford":                  { additionalThreshold: null, notes: "No additional scheme." },
  "canterbury":                 { additionalThreshold: 3, notes: "Additional scheme in designated areas. University of Kent and Canterbury Christ Church areas." },
  "medway":                     { additionalThreshold: null, notes: "No additional scheme." },

  // ── STUDENT CITIES — MIDLANDS ──────────────────────────────────────────────
  "birmingham":                 { additionalThreshold: null, notes: "No additional scheme. Mandatory HMO only. Selective licensing in designated wards." },
  "coventry":                   { additionalThreshold: 3, notes: "Additional scheme in designated areas. High student HMO density around Earlsdon, Foleshill." },
  "leicester":                  { additionalThreshold: 3, notes: "Additional scheme in designated wards including Stoneygate, University, Westcotes." },
  "nottingham":                 { additionalThreshold: null, notes: "No additional scheme. Mandatory HMO only. Selective licensing city-wide." },
  "loughborough":               { additionalThreshold: 3, notes: "Charnwood Borough Council additional scheme. High student density around university campus." },
  "charnwood":                  { additionalThreshold: 3, notes: "Additional scheme in force covering Loughborough student areas." },
  "derby":                      { additionalThreshold: null, notes: "No additional scheme." },
  "stoke-on-trent":             { additionalThreshold: null, notes: "No additional scheme." },
  "wolverhampton":              { additionalThreshold: null, notes: "No additional scheme." },
  "walsall":                    { additionalThreshold: null, notes: "No additional scheme." },
  "sandwell":                   { additionalThreshold: null, notes: "No additional scheme." },
  "northampton":                { additionalThreshold: null, notes: "No additional scheme." },
  "lincoln":                    { additionalThreshold: 3, notes: "Additional scheme in designated areas. High student HMO density around West End." },
  "city of lincoln":            { additionalThreshold: 3, notes: "Additional scheme in designated areas around university." },
  "worcester":                  { additionalThreshold: null, notes: "No additional scheme." },
  "warwick":                    { additionalThreshold: null, notes: "No additional scheme. Note: University of Warwick is in Coventry boundary." },

  // ── STUDENT CITIES — NORTH WEST ───────────────────────────────────────────
  "manchester":                 { additionalThreshold: null, notes: "No additional scheme. Mandatory HMO only. Check selective licensing by ward." },
  "salford":                    { additionalThreshold: 3, notes: "Additional scheme in force. Selective licensing city-wide." },
  "liverpool":                  { additionalThreshold: null, notes: "No additional scheme. Selective licensing in designated areas." },
  "preston":                    { additionalThreshold: null, notes: "No additional scheme." },
  "lancaster":                  { additionalThreshold: 3, notes: "Additional scheme in designated areas around university campus." },
  "blackpool":                  { additionalThreshold: null, notes: "No additional scheme." },
  "bolton":                     { additionalThreshold: null, notes: "No additional scheme. Selective licensing in parts of Bolton." },
  "bury":                       { additionalThreshold: null, notes: "No additional scheme." },
  "oldham":                     { additionalThreshold: null, notes: "No additional scheme." },
  "rochdale":                   { additionalThreshold: null, notes: "No additional scheme." },
  "stockport":                  { additionalThreshold: null, notes: "No additional scheme." },
  "tameside":                   { additionalThreshold: null, notes: "No additional scheme." },
  "trafford":                   { additionalThreshold: null, notes: "No additional scheme." },
  "wigan":                      { additionalThreshold: null, notes: "No additional scheme." },
  "chester":                    { additionalThreshold: null, notes: "No additional scheme." },
  "cheshire west and chester":  { additionalThreshold: null, notes: "No additional scheme." },

  // ── STUDENT CITIES — YORKSHIRE ────────────────────────────────────────────
  "leeds":                      { additionalThreshold: null, notes: "No additional scheme. Mandatory HMO only. Selective licensing in student areas including Headingley, Hyde Park." },
  "sheffield":                  { additionalThreshold: null, notes: "No additional scheme. Selective licensing in designated wards." },
  "bradford":                   { additionalThreshold: null, notes: "No additional scheme." },
  "hull":                       { additionalThreshold: null, notes: "No additional scheme. Selective licensing in designated areas." },
  "kingston upon hull":         { additionalThreshold: null, notes: "No additional scheme. Selective licensing in designated areas." },
  "york":                       { additionalThreshold: 3, notes: "Additional scheme in designated areas. High student HMO density around Heslington, Fulford." },
  "city of york":               { additionalThreshold: 3, notes: "Additional scheme in designated areas around university." },
  "huddersfield":               { additionalThreshold: null, notes: "No additional scheme. Part of Kirklees." },
  "kirklees":                   { additionalThreshold: null, notes: "No additional scheme." },
  "calderdale":                 { additionalThreshold: null, notes: "No additional scheme." },
  "wakefield":                  { additionalThreshold: null, notes: "No additional scheme." },
  "rotherham":                  { additionalThreshold: null, notes: "No additional scheme." },
  "doncaster":                  { additionalThreshold: null, notes: "No additional scheme." },
  "barnsley":                   { additionalThreshold: null, notes: "No additional scheme." },
  "scarborough":                { additionalThreshold: null, notes: "No additional scheme." },

  // ── STUDENT CITIES — NORTH EAST ───────────────────────────────────────────
  "newcastle upon tyne":        { additionalThreshold: 3, notes: "Additional scheme in student/HMO concentration areas including Jesmond, Heaton, Sandyford." },
  "sunderland":                 { additionalThreshold: null, notes: "No additional scheme. Selective licensing in designated areas." },
  "durham":                     { additionalThreshold: null, notes: "No additional scheme. Mandatory HMO only. High student density in Durham city centre." },
  "county durham":              { additionalThreshold: null, notes: "No additional scheme." },
  "gateshead":                  { additionalThreshold: null, notes: "No additional scheme." },
  "south tyneside":             { additionalThreshold: null, notes: "No additional scheme." },
  "north tyneside":             { additionalThreshold: null, notes: "No additional scheme." },
  "middlesbrough":              { additionalThreshold: null, notes: "No additional scheme. Selective licensing in designated wards." },
  "stockton-on-tees":           { additionalThreshold: null, notes: "No additional scheme." },
  "hartlepool":                 { additionalThreshold: null, notes: "No additional scheme." },
  "darlington":                 { additionalThreshold: null, notes: "No additional scheme." },

  // ── STUDENT CITIES — EAST ─────────────────────────────────────────────────
  "norwich":                    { additionalThreshold: 3, notes: "Additional scheme in designated areas. High student density around UEA and Norwich City College." },
  "norfolk":                    { additionalThreshold: null, notes: "No additional scheme at county level. Check Norwich specifically." },
  "ipswich":                    { additionalThreshold: null, notes: "No additional scheme." },
  "suffolk":                    { additionalThreshold: null, notes: "No additional scheme at county level." },
  "colchester":                 { additionalThreshold: 3, notes: "Additional scheme in designated areas. High student HMO density around University of Essex." },
  "essex":                      { additionalThreshold: null, notes: "No additional scheme at county level. Check individual districts." },
  "chelmsford":                 { additionalThreshold: null, notes: "No additional scheme." },
  "bedford":                    { additionalThreshold: null, notes: "No additional scheme." },
  "luton":                      { additionalThreshold: null, notes: "No additional scheme." },
  "milton keynes":              { additionalThreshold: null, notes: "No additional scheme." },
  "peterborough":               { additionalThreshold: null, notes: "No additional scheme." },
  "cambridge city":             { additionalThreshold: null, notes: "No additional scheme. See 'cambridge'." },
  "south cambridgeshire":       { additionalThreshold: null, notes: "No additional scheme." },

  // ── SOUTH WEST ────────────────────────────────────────────────────────────
  "bristol":                    { additionalThreshold: 3, notes: "Additional scheme in designated areas including Cotham, Redland, Clifton. Selective in parts." },
  "plymouth":                   { additionalThreshold: null, notes: "No additional scheme." },
  "torbay":                     { additionalThreshold: null, notes: "No additional scheme." },
  "gloucestershire":            { additionalThreshold: null, notes: "No additional scheme at county level." },
  "gloucester":                 { additionalThreshold: null, notes: "No additional scheme." },
  "cheltenham":                 { additionalThreshold: null, notes: "No additional scheme." },
  "swindon":                    { additionalThreshold: null, notes: "No additional scheme." },
  "wiltshire":                  { additionalThreshold: null, notes: "No additional scheme." },
  "bournemouth christchurch and poole": { additionalThreshold: 3, notes: "Additional scheme in designated areas. High student density around Arts University Bournemouth, BU." },
  "bournemouth":                { additionalThreshold: 3, notes: "Additional scheme in designated areas. Now part of BCP Council." },
  "poole":                      { additionalThreshold: null, notes: "Now part of BCP Council." },

  // ── DEFAULT ────────────────────────────────────────────────────────────────
  "_default": { additionalThreshold: null, notes: "No additional HMO licensing scheme found for this authority. Mandatory HMO licensing applies (5+ persons, 2+ households). Verify with the local authority." },
};

const MANDATORY_HMO = {
  minPersons:    5,
  minHouseholds: 2,
};

function getThresholds(localAuthority) {
  if (!localAuthority) return HMO_THRESHOLDS["_default"];
  const key = localAuthority.toLowerCase().trim()
    .replace(/\bcouncil\b/g, "").replace(/\bdistrict\b/g, "")
    .replace(/\bborough\b/g, "").replace(/\bcity\b/g, "")
    .replace(/\s+/g, " ").trim();
  return HMO_THRESHOLDS[key] || HMO_THRESHOLDS["_default"];
}

module.exports = { HMO_THRESHOLDS, MANDATORY_HMO, getThresholds };