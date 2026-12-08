/**
 * Single source of truth for every legal/contact detail and version string.
 *
 * - Legal pages (legal/*.md) reference these as {{TOKENS}}; the renderer in
 *   components/legal-document-page.tsx substitutes them, so nothing is duplicated.
 *
 * Values in [SQUARE BRACKETS] are PLACEHOLDERS the owner must replace before launch.
 * Do not invent a person or address here; use the real ones.
 */

/** Date every policy was last revised (ISO). Bump together with the relevant version. */
const LEGAL_LAST_UPDATED = "2026-12-08";

/** Bump a version whenever the document materially changes; shown at the top of each page. */
const LEGAL_VERSIONS = {
  terms: "3.0",
  privacy: "3.0",
  cookies: "3.0",
  "acceptable-use": "3.0",
  "health-disclaimer": "3.0",
  "data-rights": "3.0",
  "consent-notice": "3.0",
  subprocessors: "3.0"
} as const;

export type LegalVersionKey = keyof typeof LEGAL_VERSIONS;

/** Operator (the Data Fiduciary under the DPDP Act). */
const OPERATOR = {
  name: "Blume Labs",
  legalForm: "[LEGAL FORM, e.g. proprietorship / LLP / private limited]",
  registeredAddress: "[REGISTERED ADDRESS]",
  /** City whose courts have jurisdiction under the Terms. */
  jurisdictionCity: "[CITY, STATE]"
} as const;

/** Grievance Officer / Data Protection contact. Rendered on the privacy and data-rights pages. */
const DATA_PROTECTION_CONTACT = {
  name: "[NAME]",
  designation: "[DESIGNATION]",
  email: "[privacy@yourdomain]",
  postalAddress: "[POSTAL ADDRESS]",
  /** Commitments the policies make. Change here and every page follows. */
  acknowledgeWithinDays: 7,
  respondWithinDays: 30
} as const;

/** Where App Hosting runs. Confirm against the Firebase console, then replace. */
const DATA_LOCATION = "[CONFIRM: App Hosting region, e.g. Mumbai (asia-south1)]";

/** Tokens available inside the markdown pages as {{TOKEN}}. */
export function legalTokens(documentKey: LegalVersionKey): Record<string, string> {
  return {
    LAST_UPDATED: LEGAL_LAST_UPDATED,
    VERSION: LEGAL_VERSIONS[documentKey],
    OPERATOR_NAME: OPERATOR.name,
    OPERATOR_LEGAL_FORM: OPERATOR.legalForm,
    OPERATOR_ADDRESS: OPERATOR.registeredAddress,
    JURISDICTION_CITY: OPERATOR.jurisdictionCity,
    CONTACT_NAME: DATA_PROTECTION_CONTACT.name,
    CONTACT_DESIGNATION: DATA_PROTECTION_CONTACT.designation,
    CONTACT_EMAIL: DATA_PROTECTION_CONTACT.email,
    CONTACT_ADDRESS: DATA_PROTECTION_CONTACT.postalAddress,
    ACK_DAYS: String(DATA_PROTECTION_CONTACT.acknowledgeWithinDays),
    RESPONSE_DAYS: String(DATA_PROTECTION_CONTACT.respondWithinDays),
    DATA_LOCATION
  };
}

/** Replace {{TOKEN}}s; an unknown token throws so a typo fails the build instead of shipping. */
export function applyLegalTokens(markdown: string, tokens: Record<string, string>): string {
  return markdown.replace(/\{\{([A-Z_]+)\}\}/g, (_match, key: string) => {
    if (!(key in tokens)) throw new Error(`Unknown legal token {{${key}}}`);
    return tokens[key];
  });
}
