-- ============================================================================
-- FlowPilot AI — Hardened Supabase Database Schema
-- PostgreSQL schema with Strict Row Level Security (RLS), Input Constraints,
-- Search-Path Locked Security Definer Functions, and Safe RPCs
-- ============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text check (char_length(full_name) <= 100),
  email text check (char_length(email) <= 255),
  phone text check (char_length(phone) <= 30),
  avatar_url text check (char_length(avatar_url) <= 500),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. WORKFLOWS
create table if not exists public.workflows (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null check (char_length(name) between 1 and 80),
  description text default '' check (char_length(description) <= 500),
  trigger_type text default 'Manual trigger',
  status text check (status in ('active', 'paused', 'draft', 'failed')) default 'draft',
  last_run text default 'Never run',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.workflows enable row level security;

drop policy if exists "Users can manage their own workflows" on public.workflows;
create policy "Users can manage their own workflows"
  on public.workflows for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. WORKFLOW STEPS
create table if not exists public.workflow_steps (
  id uuid default gen_random_uuid() primary key,
  workflow_id uuid references public.workflows on delete cascade not null,
  step_order integer not null check (step_order >= 0),
  step_type text check (step_type in ('gen', 'save', 'act')) not null,
  label text not null check (char_length(label) <= 120),
  description text default '' check (char_length(description) <= 300),
  config jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.workflow_steps enable row level security;

drop policy if exists "Users can manage their own workflow steps" on public.workflow_steps;
create policy "Users can manage their own workflow steps"
  on public.workflow_steps for all
  using (
    exists (
      select 1 from public.workflows
      where public.workflows.id = public.workflow_steps.workflow_id
      and public.workflows.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.workflows
      where public.workflows.id = public.workflow_steps.workflow_id
      and public.workflows.user_id = auth.uid()
    )
  );

-- 4. WORKFLOW RUNS & LOGS
create table if not exists public.workflow_runs (
  id uuid default gen_random_uuid() primary key,
  workflow_id uuid references public.workflows on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  run_code text not null,
  status text check (status in ('ok', 'failed', 'running')) default 'running',
  started_at text not null,
  finished_at text,
  step_logs jsonb default '[]'::jsonb,
  error_message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.workflow_runs enable row level security;

drop policy if exists "Users can manage their workflow runs" on public.workflow_runs;
create policy "Users can manage their workflow runs"
  on public.workflow_runs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. CONVERSATIONS (AI Chat Assistant)
create table if not exists public.conversations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null check (char_length(title) between 1 and 200),
  preview text default 'New conversation' check (char_length(preview) <= 300),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.conversations enable row level security;

drop policy if exists "Users can manage their conversations" on public.conversations;
create policy "Users can manage their conversations"
  on public.conversations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. MESSAGES
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references public.conversations on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  role text check (role in ('user', 'assistant')) not null,
  content text not null check (char_length(content) between 1 and 15000),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.messages enable row level security;

drop policy if exists "Users can manage their messages" on public.messages;
create policy "Users can manage their messages"
  on public.messages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. GENERATED CONTENTS (Content Studio Saved Library)
create table if not exists public.generated_contents (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  feature_type text not null,
  topic text not null check (char_length(topic) >= 3),
  platform text default 'General',
  tone text default 'Friendly',
  language text default 'English',
  length text default 'Short',
  keywords text,
  content text not null check (char_length(content) <= 20000),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.generated_contents enable row level security;

drop policy if exists "Users can manage their generated content" on public.generated_contents;
create policy "Users can manage their generated content"
  on public.generated_contents for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 8. USER USAGE & LIMITS (Read-only for client; incremented only via secure RPC)
create table if not exists public.user_usage (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade unique not null,
  ai_requests integer default 0 check (ai_requests >= 0),
  max_ai_requests integer default 100 check (max_ai_requests > 0),
  workflow_executions integer default 0 check (workflow_executions >= 0),
  max_workflow_executions integer default 50 check (max_workflow_executions > 0),
  content_generations integer default 0 check (content_generations >= 0),
  max_content_generations integer default 100 check (max_content_generations > 0),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.user_usage enable row level security;

drop policy if exists "Users can view their own usage" on public.user_usage;
create policy "Users can view their own usage"
  on public.user_usage for select
  using (auth.uid() = user_id);

-- Security fix: Drop direct client UPDATE on user_usage so users cannot tamper with limits
drop policy if exists "Users can update their own usage" on public.user_usage;

-- 9. ACTIVITIES & NOTIFICATIONS
create table if not exists public.activities (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  icon text default 'git-branch-outline',
  title text not null check (char_length(title) <= 200),
  subtitle text not null check (char_length(subtitle) <= 300),
  status text check (status in ('ok', 'failed', 'draft')) default 'ok',
  read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.activities enable row level security;

drop policy if exists "Users can manage their activities" on public.activities;
create policy "Users can manage their activities"
  on public.activities for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 10. SECURE RPC: INCREMENT USAGE (prevents client tampering)
create or replace function public.increment_usage(usage_field text)
returns void as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  if usage_field = 'ai_requests' then
    update public.user_usage
    set ai_requests = ai_requests + 1, updated_at = now()
    where user_id = uid and ai_requests < max_ai_requests;
  elsif usage_field = 'workflow_executions' then
    update public.user_usage
    set workflow_executions = workflow_executions + 1, updated_at = now()
    where user_id = uid and workflow_executions < max_workflow_executions;
  elsif usage_field = 'content_generations' then
    update public.user_usage
    set content_generations = content_generations + 1, updated_at = now()
    where user_id = uid and content_generations < max_content_generations;
  else
    raise exception 'Invalid usage field';
  end if;
end;
$$ language plpgsql security definer set search_path = public;

-- 11. SECURE RPC: DELETE OWN ACCOUNT
create or replace function public.delete_own_account()
returns void as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;
  delete from auth.users where id = uid;
end;
$$ language plpgsql security definer set search_path = public;

-- 12. AUTH HOOK TRIGGER TO AUTO-CREATE PROFILE AND USAGE
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'FlowPilot User'),
    new.email,
    new.phone
  )
  on conflict (id) do nothing;

  insert into public.user_usage (user_id, ai_requests, workflow_executions, content_generations)
  values (new.id, 0, 0, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
