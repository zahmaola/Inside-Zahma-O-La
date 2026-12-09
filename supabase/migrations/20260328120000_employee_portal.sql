-- Employee portal: link roster rows to Auth users + read/write RLS for testers

alter table public.employees
  add column if not exists user_id uuid unique references auth.users (id) on delete set null,
  add column if not exists email text;

create index if not exists employees_user_id_idx on public.employees (user_id)
  where user_id is not null;

create index if not exists employees_email_idx on public.employees (lower(email))
  where email is not null;

create or replace function public.is_employee()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.employees e
    where e.user_id = auth.uid()
      and e.status = 'active'
  );
$$;

create or replace function public.current_employee_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select e.id
  from public.employees e
  where e.user_id = auth.uid()
    and e.status = 'active'
  limit 1;
$$;

grant execute on function public.is_employee() to authenticated;
grant execute on function public.current_employee_id() to authenticated;

-- Roster + departments readable by employees (reporter picker / labels)
create policy "employees_read_all_for_portal"
  on public.employees
  for select to authenticated
  using (public.is_admin() or public.is_employee());

create policy "departments_read_for_portal"
  on public.departments
  for select to authenticated
  using (public.is_admin() or public.is_employee());

-- Employees can read all issues and file new ones
create policy "feedback_employee_select"
  on public.feedback
  for select to authenticated
  using (public.is_employee());

create policy "feedback_employee_insert"
  on public.feedback
  for insert to authenticated
  with check (public.is_employee());

create policy "feedback_attachments_employee_select"
  on public.feedback_attachments
  for select to authenticated
  using (public.is_employee());

create policy "feedback_attachments_employee_insert"
  on public.feedback_attachments
  for insert to authenticated
  with check (public.is_employee());

-- Storage: employees can view/upload evidence on issues
create policy "feedback_attachments_employee_storage_select"
  on storage.objects for select to authenticated
  using (bucket_id = 'feedback-attachments' and public.is_employee());

create policy "feedback_attachments_employee_storage_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'feedback-attachments' and public.is_employee());
