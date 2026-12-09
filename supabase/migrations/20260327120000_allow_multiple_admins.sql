-- Allow multiple admin accounts (was limited to a single row).
drop index if exists public.admins_singleton;
