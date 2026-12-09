import { z, type ZodError } from "zod";

export function formatZodError(error: ZodError) {
  return error.issues[0]?.message ?? "Invalid input";
}

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const employeeSchema = z.object({
  full_name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email").optional().nullable(),
  department_id: z.string().uuid().nullable().optional(),
  job_title: z.string().optional().nullable(),
  avatar_url: z.string().url().optional().nullable().or(z.literal("")),
  status: z.enum(["active", "inactive"]).default("active"),
  date_added: z.string().optional(),
});

/** Admin “Add employee” — always creates a portal login (password Emp123). */
export const createEmployeeWithLoginSchema = z.object({
  full_name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  department_id: z.string().uuid().nullable().optional(),
  job_title: z.string().optional().nullable(),
  status: z.enum(["active", "inactive"]).default("active"),
});

export const testingSessionSchema = z.object({
  employee_id: z.string().uuid(),
  session_date: z.string().min(1),
  notes: z.string().optional().nullable(),
  feature_module: z.string().optional().nullable(),
  award_points: z.boolean().default(true),
});

export const defectDetailsSchema = z.object({
  module: z.string().optional().nullable(),
  platforms: z.array(z.string()).default([]),
  environment: z.string().optional().nullable(),
  priority: z.string().optional().nullable(),
  labels: z.array(z.string()).default([]),
  steps_to_reproduce: z.string().optional().nullable(),
  expected_results: z.string().optional().nullable(),
  observed_behaviour: z.string().optional().nullable(),
  version: z.string().optional().nullable(),
  developer_notes: z.string().optional().nullable(),
  project: z.string().optional().nullable(),
  team: z.string().optional().nullable(),
});

export const feedbackSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().optional().nullable(),
  employee_id: z.string().uuid({ message: "Who raised the defect is required" }),
  feature_module: z.string().optional().nullable(),
  category: z.enum([
    "bug",
    "ui_ux",
    "feature_suggestion",
    "performance",
    "usability",
    "other",
  ]),
  severity: z.enum(["critical", "high", "medium", "low"]),
  status: z.enum([
    "new",
    "under_review",
    "in_progress",
    "resolved",
    "rejected",
  ]),
  reported_at: z.string().optional(),
  admin_notes: z.string().optional().nullable(),
  is_duplicate: z.boolean().default(false),
  details: defectDetailsSchema.optional(),
});

export const missionSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional().nullable(),
  feature_module: z.string().optional().nullable(),
  instructions: z.string().optional().nullable(),
  start_date: z.string().min(1),
  end_date: z.string().min(1),
  scope: z.enum(["all", "department"]).default("all"),
  department_id: z.string().uuid().nullable().optional(),
  status: z.enum(["draft", "upcoming", "active", "completed", "cancelled"]),
  points_available: z.coerce.number().int().min(0).default(10),
  completion_criteria: z.string().optional().nullable(),
});

export const missionParticipationSchema = z.object({
  mission_id: z.string().uuid(),
  employee_id: z.string().uuid(),
  completed_at: z.string().optional(),
  validated: z.boolean().default(true),
  admin_notes: z.string().optional().nullable(),
});

export const pointsAdjustmentSchema = z.object({
  employee_id: z.string().uuid(),
  amount: z.coerce.number().int(),
  reason: z.string().min(3, "Reason is required"),
});

export const settingsSchema = z.object({
  campaign_name: z.string().min(1),
  point_rules: z.object({
    critical_bug: z.coerce.number().int().min(0),
    high_priority_bug: z.coerce.number().int().min(0),
    medium_bug: z.coerce.number().int().min(0),
    low_bug: z.coerce.number().int().min(0),
    useful_suggestion: z.coerce.number().int().min(0),
    completed_mission: z.coerce.number().int().min(0),
    documented_session: z.coerce.number().int().min(0),
    duplicate_or_invalid: z.coerce.number().int().min(0),
  }),
});
