-- FEED E ITINERANCIAS

create table public.publicacao_feed (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  tipo text not null check (tipo in ('noticia','aviso','evento','feriado','itinerancia')),
  titulo text not null,
  texto text,
  publicar_em timestamptz not null default now(),
  ativo boolean not null default true,
  autor_id uuid default auth.uid() references auth.users(id) on delete set null,
  criado_em timestamptz not null default now()
);
create index publicacao_feed_escola_idx on public.publicacao_feed(escola_id, publicar_em desc);
create index publicacao_feed_autor_idx on public.publicacao_feed(autor_id);

create table public.itinerancia (
  id uuid primary key default gen_random_uuid(),
  federacao_id uuid not null references public.federacao(id) on delete cascade,
  escola_anfitria_id uuid not null references public.escola(id) on delete cascade,
  modalidade_id uuid not null references public.modalidade(id),
  ministrante_nome text not null,
  data_inicio date not null,
  data_fim date,
  valor_inscricao numeric(12,2) not null check (valor_inscricao >= 0),
  vagas integer not null check (vagas > 0),
  split_escola numeric(5,2) not null,
  split_ministrante numeric(5,2) not null,
  split_federacao numeric(5,2) not null,
  criado_em timestamptz not null default now(),
  unique (id, escola_anfitria_id),
  check (split_escola + split_ministrante + split_federacao = 100),
  check (data_fim is null or data_fim >= data_inicio)
);
create index itinerancia_federacao_idx on public.itinerancia(federacao_id, data_inicio);
create index itinerancia_anfitria_idx on public.itinerancia(escola_anfitria_id);
create index itinerancia_modalidade_idx on public.itinerancia(modalidade_id);

create table public.inscricao_itinerancia (
  itinerancia_id uuid not null,
  anfitria_id uuid not null,
  aluno_id uuid not null references public.aluno(id) on delete cascade,
  escola_id uuid not null references public.escola(id) on delete cascade,
  pago boolean not null default false,
  criado_em timestamptz not null default now(),
  primary key (itinerancia_id, aluno_id),
  foreign key (itinerancia_id, anfitria_id) references public.itinerancia(id, escola_anfitria_id) on delete cascade,
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id)
);
create index inscricao_itinerancia_aluno_idx on public.inscricao_itinerancia(aluno_id, escola_id);
create index inscricao_itinerancia_anfitria_idx on public.inscricao_itinerancia(itinerancia_id, anfitria_id);
create index inscricao_itinerancia_escola_idx on public.inscricao_itinerancia(escola_id);

alter table public.publicacao_feed enable row level security;
alter table public.itinerancia enable row level security;
alter table public.inscricao_itinerancia enable row level security;

create policy publicacao_feed_select on public.publicacao_feed for select to authenticated
  using (escola_id in (select private.minhas_escolas()));
create policy publicacao_feed_insert on public.publicacao_feed for insert to authenticated
  with check (private.pode(escola_id, 'ver_administrativo'));
create policy publicacao_feed_update on public.publicacao_feed for update to authenticated
  using (private.pode(escola_id, 'ver_administrativo')) with check (private.pode(escola_id, 'ver_administrativo'));
create policy publicacao_feed_delete on public.publicacao_feed for delete to authenticated
  using (private.pode(escola_id, 'ver_administrativo'));

-- itinerancia e visivel a toda a federacao; so a escola anfitria escreve
create policy itinerancia_select on public.itinerancia for select to authenticated
  using (federacao_id in (select private.minhas_federacoes()));
create policy itinerancia_insert on public.itinerancia for insert to authenticated
  with check (private.pode(escola_anfitria_id, 'ver_administrativo'));
create policy itinerancia_update on public.itinerancia for update to authenticated
  using (private.pode(escola_anfitria_id, 'ver_administrativo')) with check (private.pode(escola_anfitria_id, 'ver_administrativo'));
create policy itinerancia_delete on public.itinerancia for delete to authenticated
  using (private.pode(escola_anfitria_id, 'ver_administrativo'));

create policy inscricao_select on public.inscricao_itinerancia for select to authenticated
  using (escola_id in (select private.minhas_escolas()) or anfitria_id in (select private.minhas_escolas()));
create policy inscricao_insert on public.inscricao_itinerancia for insert to authenticated
  with check (private.pode(escola_id, 'editar_aluno'));
create policy inscricao_update on public.inscricao_itinerancia for update to authenticated
  using (private.pode(anfitria_id, 'ver_administrativo') or private.pode(escola_id, 'editar_aluno'))
  with check (private.pode(anfitria_id, 'ver_administrativo') or private.pode(escola_id, 'editar_aluno'));
create policy inscricao_delete on public.inscricao_itinerancia for delete to authenticated
  using (private.pode(escola_id, 'editar_aluno'));
