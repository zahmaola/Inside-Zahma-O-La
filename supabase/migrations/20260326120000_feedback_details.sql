-- Structured defect-raising fields for feedback (title/reporter stay on the row).
alter table public.feedback
  add column if not exists details jsonb not null default '{}'::jsonb;
