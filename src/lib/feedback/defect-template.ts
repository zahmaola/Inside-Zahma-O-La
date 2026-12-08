import type { FeedbackSeverity } from "@/types/database";

export const DEFECT_MODULES = [
  "Core Functions",
  "Support Functions",
  "Operational Functions",
  "Non-Functional Requirements",
] as const;

export const DEFECT_PLATFORMS = ["iOS", "Android", "Web Base"] as const;

export const DEFECT_ENVIRONMENTS = ["Development", "Testflight", "Production"] as const;

/** UI labels mapped to stored severity values */
export const DEFECT_SEVERITY_OPTIONS: {
  value: FeedbackSeverity;
  label: string;
  color: string;
}[] = [
  { value: "critical", label: "Critical", color: "#ef4444" },
  { value: "high", label: "Major", color: "#f97316" },
  { value: "medium", label: "Minor", color: "#eab308" },
  { value: "low", label: "Cosmetic", color: "#3b82f6" },
];

export const DEFECT_PRIORITIES = [
  "No priority",
  "Urgent",
  "High",
  "Medium",
  "Low",
] as const;

export const DEFECT_LABELS = [
  "Back End",
  "Bugs",
  "Business Team",
  "Development Team",
  "Front End",
  "Issue",
  "New features",
  "Production Team",
  "Secure",
] as const;

export const DEFECT_PROJECT = "Zahma O La v2";
export const DEFECT_TEAM = "6 — Testing & QA";

export type DefectDetails = {
  module?: string | null;
  platforms?: string[];
  environment?: string | null;
  priority?: string | null;
  labels?: string[];
  steps_to_reproduce?: string | null;
  expected_results?: string | null;
  observed_behaviour?: string | null;
  version?: string | null;
  developer_notes?: string | null;
  project?: string | null;
  team?: string | null;
};

export function composeDefectDescription(details: DefectDetails): string {
  const blocks: string[] = [];

  if (details.steps_to_reproduce?.trim()) {
    blocks.push(`Steps to Reproduce\n${details.steps_to_reproduce.trim()}`);
  }
  if (details.expected_results?.trim()) {
    blocks.push(`Expected Results\n${details.expected_results.trim()}`);
  }
  if (details.observed_behaviour?.trim()) {
    blocks.push(`Observed Behaviour\n${details.observed_behaviour.trim()}`);
  }
  if (details.version?.trim()) {
    blocks.push(`Version\n${details.version.trim()}`);
  }
  if (details.developer_notes?.trim()) {
    blocks.push(`Developer notes\n${details.developer_notes.trim()}`);
  }

  const meta: string[] = [];
  if (details.platforms?.length) meta.push(`Platform: ${details.platforms.join(", ")}`);
  if (details.environment) meta.push(`Environment: ${details.environment}`);
  if (details.priority) meta.push(`Priority: ${details.priority}`);
  if (details.labels?.length) meta.push(`Labels: ${details.labels.join(", ")}`);
  if (details.project) meta.push(`Project: ${details.project}`);
  if (details.team) meta.push(`Team: ${details.team}`);
  if (meta.length) blocks.push(meta.join("\n"));

  return blocks.join("\n\n");
}

export function parseDefectDetails(value: unknown): DefectDetails {
  if (!value || typeof value !== "object") return {};
  return value as DefectDetails;
}
