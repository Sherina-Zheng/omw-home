-- Run once in the Supabase SQL editor.
-- Stores one translation per alert version, language and translator. Only the translate
-- function (service role) reads or writes it: RLS is on with no policies.
create table if not exists public.alert_translations (
  alert_id text not null,
  updated_at bigint not null,
  target text not null check (target in ('zh-Hans', 'zh-Hant', 'es')),
  provider text not null default 'deepl' check (provider in ('deepl', 'claude')),
  title text not null default '',
  text text not null,
  details text not null default '',
  meaning text not null default '',
  created_at timestamptz not null default now(),
  primary key (alert_id, updated_at, target, provider)
);

alter table public.alert_translations enable row level security;
