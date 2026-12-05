-- ============================================================================
-- FlowPilot AI — Supabase Database Schema
-- Complete PostgreSQL schema with Row Level Security (RLS) and triggers
-- ============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 2. WORKFLOWS
create table if not exists public.workflows (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  description text default '',
  trigger_type text default 'Manual trigger',
  status text check (status in ('active', 'paused', 'draft', 'failed')) default 'draft',
  last_run text default 'Never run',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.workflows enable row level security;

create policy "Users can manage their own workflows"
  on public.workflows for all
  using (auth.uid() = user_id);

-- 3. WORKFLOW STEPS
create table if not exists public.workflow_steps (
  id uuid default gen_random_uuid() primary key,
  workflow_id uuid references public.workflows on delete cascade not null,
  step_order integer not null,
  step_type text check (step_type in ('gen', 'save', 'act')) not null,
  label text not null,
  description text default '',
  config jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.workflow_steps enable row level security;

create policy "Users can manage their own workflow steps"
  on public.workflow_steps for all
  using (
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

create policy "Users can manage their workflow runs"
  on public.workflow_runs for all
  using (auth.uid() = user_id);

-- 5. CONVERSATIONS (AI Chat Assistant)
create table if not exists public.conversations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  preview text default 'New conversation',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.conversations enable row level security;

create policy "Users can manage their conversations"
  on public.conversations for all
  using (auth.uid() = user_id);

-- 6. MESSAGES
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references public.conversations on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  role text check (role in ('user', 'assistant')) not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.messages enable row level security;

create policy "Users can manage their messages"
  on public.messages for all
  using (auth.uid() = user_id);

-- 7. GENERATED CONTENTS (Content Studio Saved Library)
create table if not exists public.generated_contents (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  feature_type text not null,
  topic text not null,
  platform text default 'General',
  tone text default 'Friendly',
  language text default 'English',
  length text default 'Short',
  keywords text,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.generated_contents enable row level security;

create policy "Users can manage their generated content"
  on public.generated_contents for all
  using (auth.uid() = user_id);

-- 8. USER USAGE & LIMITS
create table if not exists public.user_usage (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade unique not null,
  ai_requests integer default 0,
  max_ai_requests integer default 100,
  workflow_executions integer default 0,
  max_workflow_executions integer default 50,
  content_generations integer default 0,
  max_content_generations integer default 100,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.user_usage enable row level security;

create policy "Users can view their own usage"
  on public.user_usage for select
  using (auth.uid() = user_id);

create policy "Users can update their own usage"
  on public.user_usage for update
  using (auth.uid() = user_id);

-- 9. ACTIVITIES & NOTIFICATIONS
create table if not exists public.activities (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  icon text default 'git-branch-outline',
  title text not null,
  subtitle text not null,
  status text check (status in ('ok', 'failed', 'draft')) default 'ok',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.activities enable row level security;

create policy "Users can manage their activities"
  on public.activities for all
  using (auth.uid() = user_id);

-- 10. AUTH HOOK TRIGGER TO AUTO-CREATE PROFILE AND USAGE
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'FlowPilot User'),
    new.email,
    new.phone
  );

  insert into public.user_usage (user_id, ai_requests, workflow_executions, content_generations)
  values (new.id, 0, 0, 0);

  return new;
end;
$$ language plpgsql security definer;

-- Trigger definition
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
