create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content_type text not null check (
    content_type in ('link', 'text', 'image', 'video', 'repo')
  ),
  title text,
  original_text text,
  summary text,
  source_url text,
  source_platform text,
  source_title text,
  external_id text,
  external_raw jsonb not null default '{}'::jsonb,
  category text,
  sub_category text,
  key_points jsonb not null default '[]'::jsonb,
  actions jsonb not null default '[]'::jsonb,
  ai_provider text not null default 'deepseek',
  ai_model text,
  ai_analyzed boolean not null default false,
  ai_error text,
  status text not null default 'inbox' check (
    status in ('inbox', 'unread', 'learning', 'archived')
  ),
  importance text not null default 'medium' check (
    importance in ('low', 'medium', 'high')
  ),
  cover_image_url text,
  imported_from text,
  import_job_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index items_user_source_external_id_unique
on public.items (user_id, source_platform, external_id)
where external_id is not null and external_id <> '';

create index items_user_id_idx on public.items (user_id);
create index items_content_type_idx on public.items (content_type);
create index items_source_platform_idx on public.items (source_platform);
create index items_created_at_idx on public.items (created_at);
create index items_ai_analyzed_idx on public.items (ai_analyzed);
create index items_status_idx on public.items (status);

create trigger set_items_updated_at
before update on public.items
for each row
execute function public.set_updated_at();

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create index tags_user_id_idx on public.tags (user_id);

create table public.item_tags (
  item_id uuid not null references public.items(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (item_id, tag_id)
);

create index item_tags_tag_id_idx on public.item_tags (tag_id);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  file_url text not null,
  file_path text,
  file_type text,
  file_size bigint,
  ocr_text text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index attachments_user_id_idx on public.attachments (user_id);
create index attachments_item_id_idx on public.attachments (item_id);

create table public.external_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (
    platform in ('bilibili', 'youtube', 'github', 'douyin', 'xiaohongshu', 'web')
  ),
  account_name text,
  external_user_id text,
  access_token_encrypted text,
  refresh_token_encrypted text,
  cookie_encrypted text,
  sync_enabled boolean not null default true,
  last_synced_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index external_accounts_user_platform_external_user_id_unique
on public.external_accounts (user_id, platform, external_user_id)
where external_user_id is not null and external_user_id <> '';

create index external_accounts_user_id_idx on public.external_accounts (user_id);
create index external_accounts_platform_idx on public.external_accounts (platform);

create trigger set_external_accounts_updated_at
before update on public.external_accounts
for each row
execute function public.set_updated_at();

create table public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  external_account_id uuid references public.external_accounts(id) on delete set null,
  platform text not null check (
    platform in ('bilibili', 'youtube', 'github', 'douyin', 'xiaohongshu', 'web')
  ),
  source_url text,
  source_name text,
  status text not null default 'pending' check (
    status in ('pending', 'running', 'success', 'failed', 'partial')
  ),
  total_count integer not null default 0,
  success_count integer not null default 0,
  failed_count integer not null default 0,
  error_message text,
  started_at timestamptz,
  finished_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index import_jobs_user_id_idx on public.import_jobs (user_id);
create index import_jobs_external_account_id_idx
on public.import_jobs (external_account_id);
create index import_jobs_platform_idx on public.import_jobs (platform);
create index import_jobs_status_idx on public.import_jobs (status);
create index import_jobs_created_at_idx on public.import_jobs (created_at);

create trigger set_import_jobs_updated_at
before update on public.import_jobs
for each row
execute function public.set_updated_at();

alter table public.items
add constraint items_import_job_id_fkey
foreign key (import_job_id) references public.import_jobs(id) on delete set null;

create index items_import_job_id_idx on public.items (import_job_id);

alter table public.items enable row level security;
alter table public.tags enable row level security;
alter table public.item_tags enable row level security;
alter table public.attachments enable row level security;
alter table public.external_accounts enable row level security;
alter table public.import_jobs enable row level security;

create policy "items_select_own"
on public.items for select
using (user_id = auth.uid());

create policy "items_insert_own"
on public.items for insert
with check (
  user_id = auth.uid()
  and (
    import_job_id is null
    or exists (
      select 1
      from public.import_jobs
      where import_jobs.id = items.import_job_id
        and import_jobs.user_id = auth.uid()
    )
  )
);

create policy "items_update_own"
on public.items for update
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and (
    import_job_id is null
    or exists (
      select 1
      from public.import_jobs
      where import_jobs.id = items.import_job_id
        and import_jobs.user_id = auth.uid()
    )
  )
);

create policy "items_delete_own"
on public.items for delete
using (user_id = auth.uid());

create policy "tags_select_own"
on public.tags for select
using (user_id = auth.uid());

create policy "tags_insert_own"
on public.tags for insert
with check (user_id = auth.uid());

create policy "tags_update_own"
on public.tags for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "tags_delete_own"
on public.tags for delete
using (user_id = auth.uid());

create policy "item_tags_select_own_item"
on public.item_tags for select
using (
  exists (
    select 1
    from public.items
    where items.id = item_tags.item_id
      and items.user_id = auth.uid()
  )
);

create policy "item_tags_insert_own_item_and_tag"
on public.item_tags for insert
with check (
  exists (
    select 1
    from public.items
    where items.id = item_tags.item_id
      and items.user_id = auth.uid()
  )
  and exists (
    select 1
    from public.tags
    where tags.id = item_tags.tag_id
      and tags.user_id = auth.uid()
  )
);

create policy "item_tags_update_own_item_and_tag"
on public.item_tags for update
using (
  exists (
    select 1
    from public.items
    where items.id = item_tags.item_id
      and items.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.items
    where items.id = item_tags.item_id
      and items.user_id = auth.uid()
  )
  and exists (
    select 1
    from public.tags
    where tags.id = item_tags.tag_id
      and tags.user_id = auth.uid()
  )
);

create policy "item_tags_delete_own_item"
on public.item_tags for delete
using (
  exists (
    select 1
    from public.items
    where items.id = item_tags.item_id
      and items.user_id = auth.uid()
  )
);

create policy "attachments_select_own"
on public.attachments for select
using (user_id = auth.uid());

create policy "attachments_insert_own"
on public.attachments for insert
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.items
    where items.id = attachments.item_id
      and items.user_id = auth.uid()
  )
);

create policy "attachments_update_own"
on public.attachments for update
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.items
    where items.id = attachments.item_id
      and items.user_id = auth.uid()
  )
);

create policy "attachments_delete_own"
on public.attachments for delete
using (user_id = auth.uid());

create policy "external_accounts_select_own"
on public.external_accounts for select
using (user_id = auth.uid());

create policy "external_accounts_insert_own"
on public.external_accounts for insert
with check (user_id = auth.uid());

create policy "external_accounts_update_own"
on public.external_accounts for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "external_accounts_delete_own"
on public.external_accounts for delete
using (user_id = auth.uid());

create policy "import_jobs_select_own"
on public.import_jobs for select
using (user_id = auth.uid());

create policy "import_jobs_insert_own"
on public.import_jobs for insert
with check (
  user_id = auth.uid()
  and (
    external_account_id is null
    or exists (
      select 1
      from public.external_accounts
      where external_accounts.id = import_jobs.external_account_id
        and external_accounts.user_id = auth.uid()
    )
  )
);

create policy "import_jobs_update_own"
on public.import_jobs for update
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and (
    external_account_id is null
    or exists (
      select 1
      from public.external_accounts
      where external_accounts.id = import_jobs.external_account_id
        and external_accounts.user_id = auth.uid()
    )
  )
);

create policy "import_jobs_delete_own"
on public.import_jobs for delete
using (user_id = auth.uid());
