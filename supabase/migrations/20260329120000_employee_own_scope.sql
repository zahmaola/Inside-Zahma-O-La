-- Employees may only manage their own feedback; leaderboard needs aggregate reads.

-- Own-feedback only (replace open portal policies)
drop policy if exists "feedback_employee_select" on public.feedback;
drop policy if exists "feedback_employee_insert" on public.feedback;
drop policy if exists "feedback_attachments_employee_select" on public.feedback_attachments;
drop policy if exists "feedback_attachments_employee_insert" on public.feedback_attachments;
drop policy if exists "feedback_attachments_employee_storage_select" on storage.objects;
drop policy if exists "feedback_attachments_employee_storage_insert" on storage.objects;

create policy "feedback_employee_select_own"
  on public.feedback
  for select to authenticated
  using (employee_id = public.current_employee_id());

create policy "feedback_employee_insert_own"
  on public.feedback
  for insert to authenticated
  with check (employee_id = public.current_employee_id());

create policy "feedback_employee_update_own"
  on public.feedback
  for update to authenticated
  using (employee_id = public.current_employee_id())
  with check (employee_id = public.current_employee_id());

create policy "feedback_attachments_employee_select_own"
  on public.feedback_attachments
  for select to authenticated
  using (
    exists (
      select 1
      from public.feedback f
      where f.id = feedback_id
        and f.employee_id = public.current_employee_id()
    )
  );

create policy "feedback_attachments_employee_insert_own"
  on public.feedback_attachments
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.feedback f
      where f.id = feedback_id
        and f.employee_id = public.current_employee_id()
    )
  );

create policy "feedback_attachments_employee_storage_select_own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'feedback-attachments'
    and public.is_employee()
    and exists (
      select 1
      from public.feedback_attachments fa
      join public.feedback f on f.id = fa.feedback_id
      where fa.storage_path = name
        and f.employee_id = public.current_employee_id()
    )
  );

create policy "feedback_attachments_employee_storage_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'feedback-attachments'
    and public.is_employee()
  );

-- Leaderboard / overview reads
create policy "points_employee_select"
  on public.points_transactions
  for select to authenticated
  using (public.is_employee());

create policy "testing_sessions_employee_select_own"
  on public.testing_sessions
  for select to authenticated
  using (employee_id = public.current_employee_id());

create policy "mission_participation_employee_select_own"
  on public.mission_participation
  for select to authenticated
  using (employee_id = public.current_employee_id());

-- Aggregate feedback counts for leaderboard (employees can't see others' rows)
create or replace function public.employee_feedback_counts(
  p_start timestamptz default null,
  p_end timestamptz default null
)
returns table (employee_id uuid, report_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select f.employee_id, count(*)::bigint as report_count
  from public.feedback f
  where f.employee_id is not null
    and (p_start is null or f.reported_at >= p_start)
    and (p_end is null or f.reported_at <= p_end)
  group by f.employee_id;
$$;

grant execute on function public.employee_feedback_counts(timestamptz, timestamptz) to authenticated;

-- Profile: employees can update their own roster row (app only sets avatar_url)
create policy "employees_update_own"
  on public.employees
  for update to authenticated
  using (id = public.current_employee_id())
  with check (id = public.current_employee_id());

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatars_public_select"
  on storage.objects for select to public
  using (bucket_id = 'avatars');

create policy "avatars_employee_upload_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and public.is_employee()
    and (storage.foldername(name))[1] = public.current_employee_id()::text
  );

create policy "avatars_employee_update_own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and public.is_employee()
    and (storage.foldername(name))[1] = public.current_employee_id()::text
  )
  with check (
    bucket_id = 'avatars'
    and public.is_employee()
    and (storage.foldername(name))[1] = public.current_employee_id()::text
  );

create policy "avatars_employee_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'avatars'
    and public.is_employee()
    and (storage.foldername(name))[1] = public.current_employee_id()::text
  );
