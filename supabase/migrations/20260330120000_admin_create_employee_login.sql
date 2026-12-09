-- Admins can create an employee roster row + Auth login (default password Emp123)
create extension if not exists pgcrypto;

create or replace function public.admin_create_employee_with_login(
  p_full_name text,
  p_email text,
  p_department_id uuid default null,
  p_job_title text default null,
  p_status text default 'active'
)
returns uuid
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_user_id uuid;
  v_employee_id uuid;
  v_email text := lower(trim(p_email));
  v_password text := 'Emp123';
  v_status text := coalesce(nullif(trim(p_status), ''), 'active');
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only admins can create employee logins';
  end if;

  if p_full_name is null or length(trim(p_full_name)) < 2 then
    raise exception 'Name is required';
  end if;

  if v_email is null or v_email !~ '^[^@]+@[^@]+\.[^@]+$' then
    raise exception 'Enter a valid email';
  end if;

  if v_status not in ('active', 'inactive') then
    raise exception 'Invalid status';
  end if;

  if exists (
    select 1 from public.employees e where lower(coalesce(e.email, '')) = v_email
  ) then
    raise exception 'An employee with this email already exists';
  end if;

  select u.id into v_user_id
  from auth.users u
  where lower(u.email) = v_email
  limit 1;

  if v_user_id is null then
    v_user_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      recovery_token,
      email_change_token_new,
      email_change,
      is_sso_user,
      is_anonymous
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      v_email,
      crypt(v_password, gen_salt('bf')),
      timezone('utc', now()),
      jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
      jsonb_build_object('display_name', trim(p_full_name)),
      timezone('utc', now()),
      timezone('utc', now()),
      '',
      '',
      '',
      '',
      false,
      false
    );

    insert into auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) values (
      gen_random_uuid(),
      v_user_id,
      jsonb_build_object(
        'sub', v_user_id::text,
        'email', v_email,
        'email_verified', true,
        'phone_verified', false
      ),
      'email',
      v_user_id::text,
      timezone('utc', now()),
      timezone('utc', now()),
      timezone('utc', now())
    );
  else
    if exists (select 1 from public.admins a where a.user_id = v_user_id) then
      raise exception 'This email belongs to an admin account';
    end if;

    if exists (select 1 from public.employees e where e.user_id = v_user_id) then
      raise exception 'This email is already linked to an employee';
    end if;

    update auth.users
      set encrypted_password = crypt(v_password, gen_salt('bf')),
          email_confirmed_at = coalesce(email_confirmed_at, timezone('utc', now())),
          updated_at = timezone('utc', now())
    where id = v_user_id;
  end if;

  insert into public.employees (
    full_name,
    department_id,
    job_title,
    status,
    email,
    user_id,
    date_added
  ) values (
    trim(p_full_name),
    p_department_id,
    nullif(trim(coalesce(p_job_title, '')), ''),
    v_status,
    v_email,
    v_user_id,
    current_date
  )
  returning id into v_employee_id;

  return v_employee_id;
end;
$$;

revoke all on function public.admin_create_employee_with_login(text, text, uuid, text, text) from public;
grant execute on function public.admin_create_employee_with_login(text, text, uuid, text, text) to authenticated;
