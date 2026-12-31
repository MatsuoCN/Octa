create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.escola (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cidade text,
  criado_por uuid default auth.uid() references auth.users(id) on delete set null,
  criado_em timestamptz not null default now()
);
create index escola_criado_por_idx on public.escola(criado_por);

create table public.perfil (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  criado_em timestamptz not null default now()
);

create table public.usuario_escola (
  usuario_id uuid not null references public.perfil(id) on delete cascade,
  escola_id uuid not null references public.escola(id) on delete cascade,
  papel text not null check (papel in ('dono','gestor','instrutor','recepcao')),
  criado_em timestamptz not null default now(),
  primary key (usuario_id, escola_id)
);
create index usuario_escola_escola_id_idx on public.usuario_escola(escola_id);

-- funcoes auxiliares (schema private, nao exposto pela API)
create function private.minhas_escolas() returns setof uuid
language sql stable security definer set search_path = ''
as $$ select escola_id from public.usuario_escola where usuario_id = (select auth.uid()) $$;

create function private.e_gestor(p_escola uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.usuario_escola
  where usuario_id = (select auth.uid()) and escola_id = p_escola and papel in ('dono','gestor')
) $$;

create function private.escola_sem_membros(p_escola uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select not exists (select 1 from public.usuario_escola where escola_id = p_escola) $$;

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.perfil (id, nome)
  values (new.id, coalesce(new.raw_user_meta_data->>'nome', new.email));
  return new;
end $$;

create function private.set_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.atualizado_em = now();
  return new;
end $$;

revoke execute on all functions in schema private from public, anon;
grant execute on function private.minhas_escolas() to authenticated;
grant execute on function private.e_gestor(uuid) to authenticated;
grant execute on function private.escola_sem_membros(uuid) to authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

-- RLS
alter table public.escola enable row level security;
alter table public.perfil enable row level security;
alter table public.usuario_escola enable row level security;

create policy escola_select on public.escola for select to authenticated
  using (id in (select private.minhas_escolas()) or criado_por = (select auth.uid()));
create policy escola_insert on public.escola for insert to authenticated
  with check (criado_por = (select auth.uid()));
create policy escola_update on public.escola for update to authenticated
  using (private.e_gestor(id)) with check (private.e_gestor(id));

create policy perfil_select on public.perfil for select to authenticated
  using (
    id = (select auth.uid())
    or id in (select usuario_id from public.usuario_escola where escola_id in (select private.minhas_escolas()))
  );
create policy perfil_update on public.perfil for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy usuario_escola_select on public.usuario_escola for select to authenticated
  using (escola_id in (select private.minhas_escolas()));
create policy usuario_escola_insert on public.usuario_escola for insert to authenticated
  with check (
    private.e_gestor(escola_id)
    or (
      usuario_id = (select auth.uid())
      and papel = 'dono'
      and private.escola_sem_membros(escola_id)
      and escola_id in (select id from public.escola where criado_por = (select auth.uid()))
    )
  );
create policy usuario_escola_update on public.usuario_escola for update to authenticated
  using (private.e_gestor(escola_id)) with check (private.e_gestor(escola_id));
create policy usuario_escola_delete on public.usuario_escola for delete to authenticated
  using (private.e_gestor(escola_id) or usuario_id = (select auth.uid()));
