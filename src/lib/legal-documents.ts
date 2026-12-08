export type LegalDocumentKey =
  | "terms"
  | "privacy"
  | "cookies"
  | "acceptable-use"
  | "health-disclaimer"
  | "data-rights"
  | "consent-notice"
  | "subprocessors";

export type LegalDocumentMeta = {
  key: LegalDocumentKey;
  title: string;
  href: string;
  source: string;
  description: string;
};

export const LEGAL_DOCUMENTS: LegalDocumentMeta[] = [
  {
    key: "terms",
    title: "Terms of Service",
    href: "/terms",
    source: "terms-of-service.md",
    description: "The terms for using FitSplit: the routines, your device data, health and liability."
  },
  {
    key: "privacy",
    title: "Privacy Notice",
    href: "/privacy",
    source: "privacy-policy.md",
    description: "What personal data FitSplit collects, why, how long we keep it, who processes it, and your rights."
  },
  {
    key: "cookies",
    title: "Cookie Policy",
    href: "/cookies",
    source: "cookie-policy.md",
    description: "FitSplit sets no cookies. The browser storage it uses, listed in full."
  },
  {
    key: "acceptable-use",
    title: "Acceptable Use Policy",
    href: "/acceptable-use",
    source: "acceptable-use-policy.md",
    description: "Rules for safe and lawful use of FitSplit."
  },
  {
    key: "health-disclaimer",
    title: "Health and Fitness Disclaimer",
    href: "/health-disclaimer",
    source: "health-and-fitness-disclaimer.md",
    description: "Important medical, workout, nutrition, and exercise-risk disclaimers."
  },
  {
    key: "data-rights",
    title: "Data Rights and Grievance Notice",
    href: "/data-rights",
    source: "data-rights-and-grievance-notice.md",
    description: "How to view, change or erase the answers on your device, withdraw consent, or raise a grievance."
  },
  {
    key: "consent-notice",
    title: "Consent Notice",
    href: "/consent-notice",
    source: "consent-notice.md",
    description: "What you agree to by using FitSplit, and the one optional choice it asks for."
  },
  {
    key: "subprocessors",
    title: "Subprocessor List",
    href: "/subprocessors",
    source: "subprocessors.md",
    description: "The service providers that process personal data for FitSplit."
  }
];

export function getLegalDocument(key: LegalDocumentKey) {
  const document = LEGAL_DOCUMENTS.find((item) => item.key === key);
  if (!document) {
    throw new Error(`Unknown legal document: ${key}`);
  }
  return document;
}

