"use server";

import { isDemoMode } from "@/lib/demo/data";
import { requireEmployee } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  composeDefectDescription,
  parseDefectDetails,
} from "@/lib/feedback/defect-template";
import { feedbackSchema, formatZodError } from "@/lib/validations/schemas";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/app/actions/auth";

const DEMO_WRITE_ERROR =
  "Connect Supabase to persist data. Demo mode is read-only." as const;

const ownFeedbackUpdateSchema = feedbackSchema
  .pick({
    title: true,
    description: true,
    feature_module: true,
    category: true,
    severity: true,
    details: true,
  })
  .partial()
  .extend({
    id: z.string().uuid(),
  });

function revalidatePortal(feedbackId?: string) {
  revalidatePath("/portal");
  revalidatePath("/portal/feedback");
  revalidatePath("/portal/leaderboard");
  revalidatePath("/portal/profile");
  if (feedbackId) revalidatePath(`/portal/feedback/${feedbackId}`);
}

/** Employees may edit their own report fields — never status / validation. */
export async function updateOwnFeedback(
  input: unknown,
): Promise<ActionResult> {
  if (isDemoMode()) return { error: DEMO_WRITE_ERROR };

  const parsed = ownFeedbackUpdateSchema.safeParse(input);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const { employee } = await requireEmployee();
  const supabase = await createClient();

  const { data: existing, error: fetchError } = await supabase
    .from("feedback")
    .select("id, employee_id, details")
    .eq("id", parsed.data.id)
    .maybeSingle();

  if (fetchError) return { error: fetchError.message };
  if (!existing || existing.employee_id !== employee.id) {
    return { error: "You can only edit your own feedback." };
  }

  const nextDetails =
    parsed.data.details !== undefined
      ? parsed.data.details
      : parseDefectDetails(existing.details);

  const description =
    parsed.data.description !== undefined
      ? parsed.data.description
      : parsed.data.details
        ? composeDefectDescription(parsed.data.details)
        : undefined;

  const { error } = await supabase
    .from("feedback")
    .update({
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(parsed.data.feature_module !== undefined
        ? { feature_module: parsed.data.feature_module }
        : {}),
      ...(parsed.data.category !== undefined
        ? { category: parsed.data.category }
        : {}),
      ...(parsed.data.severity !== undefined
        ? { severity: parsed.data.severity }
        : {}),
      ...(parsed.data.details !== undefined ? { details: nextDetails } : {}),
    })
    .eq("id", parsed.data.id)
    .eq("employee_id", employee.id);

  if (error) return { error: error.message };

  revalidatePortal(parsed.data.id);
  return { success: true };
}

export async function updateOwnAvatar(
  formData: FormData,
): Promise<ActionResult & { url?: string }> {
  if (isDemoMode()) return { error: DEMO_WRITE_ERROR };

  const { employee } = await requireEmployee();
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose a photo." };
  }
  if (!file.type.startsWith("image/")) {
    return { error: "Avatar must be an image." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "Photo must be under 5MB." };
  }

  const supabase = await createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${employee.id}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) return { error: uploadError.message };

  const {
    data: { publicUrl },
  } = supabase.storage.from("avatars").getPublicUrl(path);

  const { error } = await supabase
    .from("employees")
    .update({ avatar_url: publicUrl })
    .eq("id", employee.id);

  if (error) return { error: error.message };

  revalidatePortal();
  return { success: true, url: publicUrl };
}

const ownTitleSchema = z.object({
  job_title: z.string().max(80).optional().nullable(),
});

export async function updateOwnTitle(input: unknown): Promise<ActionResult> {
  if (isDemoMode()) return { error: DEMO_WRITE_ERROR };

  const parsed = ownTitleSchema.safeParse(input);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const { employee } = await requireEmployee();
  const supabase = await createClient();
  const title = parsed.data.job_title?.trim() || null;

  const { error } = await supabase
    .from("employees")
    .update({ job_title: title })
    .eq("id", employee.id);

  if (error) return { error: error.message };

  revalidatePortal();
  return { success: true };
}

export async function createOwnFeedback(
  input: unknown,
): Promise<ActionResult & { id?: string }> {
  if (isDemoMode()) return { error: DEMO_WRITE_ERROR };

  const { employee } = await requireEmployee();
  const parsed = feedbackSchema.safeParse({
    ...(typeof input === "object" && input ? input : {}),
    employee_id: employee.id,
  });
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("feedback")
    .insert({
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      employee_id: employee.id,
      department_id: employee.department_id,
      feature_module: parsed.data.feature_module ?? null,
      category: parsed.data.category,
      severity: parsed.data.severity,
      status: "under_review",
      reported_at: new Date().toISOString(),
      is_duplicate: false,
      details: parsed.data.details ?? {},
      validated: false,
      points_awarded: false,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePortal(data.id);
  return { success: true, id: data.id };
}
