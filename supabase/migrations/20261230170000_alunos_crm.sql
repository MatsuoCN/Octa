-- ALUNOS E CRM
-- O aluno e global dentro da federacao (historico de graduacao atravessa escolas);
-- o vinculo com cada escola (aluno_escola) guarda status, creditos, trancamento etc.

create table public.aluno (
  id uuid primary key default gen_random_uuid(),
  federacao_id uuid not null references public.federacao(id),
  nome text not null,
  data_nascimento date,
  genero text not null default 'Não declarado' check (genero in ('Feminino','Masculino','Outro','Não declarado')),
  cpf text,
  telefone text,
  telefone_digitos text generated always as (nullif(regexp_replace(coalesce(telefone,''), '\D', '', 'g'), '')) stored,
  email text,
  verificado boolean not null default false,
  foto_url text,
  cep text, logradouro text, numero text, complemento text, bairro text, cidade text, uf char(2),
  responsavel_nome text, responsavel_telefone text, responsavel_parentesco text,
  contato_emergencia_nome text, contato_emergencia_telefone text,
  termos_aceitos_em timestamptz,
  criado_por uuid default auth.uid() references auth.users(id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create unique index aluno_federacao_cpf_uk on public.aluno(federacao_id, cpf) where cpf is not null;
create index aluno_federacao_telefone_idx on public.aluno(federacao_id, telefone_digitos);
create index aluno_criado_por_idx on public.aluno(criado_por);
create trigger aluno_updated before update on public.aluno for each row execute function private.set_updated_at();

create table public.aluno_escola (
  aluno_id uuid not null references public.aluno(id) on delete cascade,
  escola_id uuid not null references public.escola(id) on delete cascade,
  status text not null default 'experimental' check (status in ('em_dia','atraso','experimental','trancado','inativo')),
  aluno_desde date not null default current_date,
  conferir boolean not null default false,
  creditos numeric(12,2) not null default 0 check (creditos >= 0),
  observacoes text,
  trancamento_inicio date,
  trancamento_fim date,
  encerramento_data date,
  encerramento_motivo_id uuid,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  primary key (aluno_id, escola_id),
  foreign key (encerramento_motivo_id, escola_id) references public.motivo_encerramento(id, escola_id),
  check (trancamento_fim is null or trancamento_inicio is null or trancamento_fim >= trancamento_inicio)
);
create index aluno_escola_escola_idx on public.aluno_escola(escola_id, status);
create index aluno_escola_motivo_idx on public.aluno_escola(encerramento_motivo_id, escola_id);
create trigger aluno_escola_updated before update on public.aluno_escola for each row execute function private.set_updated_at();

create table public.aluno_modalidade (
  aluno_id uuid not null,
  escola_id uuid not null,
  modalidade_id uuid not null references public.modalidade(id) on delete cascade,
  primary key (aluno_id, escola_id, modalidade_id),
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id) on delete cascade
);
create index aluno_modalidade_escola_idx on public.aluno_modalidade(escola_id);
create index aluno_modalidade_mod_idx on public.aluno_modalidade(modalidade_id);

create table public.graduacao (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null,
  escola_id uuid not null,
  modalidade_id uuid not null,
  nivel integer not null,
  data date not null default current_date,
  avaliador_id uuid,
  criado_em timestamptz not null default now(),
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id) on delete cascade,
  foreign key (modalidade_id, nivel) references public.nivel_graduacao(modalidade_id, ordem),
  foreign key (avaliador_id, escola_id) references public.instrutor(id, escola_id)
);
create index graduacao_aluno_idx on public.graduacao(aluno_id, modalidade_id, nivel);
create index graduacao_escola_idx on public.graduacao(escola_id);
create index graduacao_modalidade_nivel_idx on public.graduacao(modalidade_id, nivel);
create index graduacao_avaliador_idx on public.graduacao(avaliador_id, escola_id);

create table public.lead (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  nome text not null,
  telefone text,
  telefone_digitos text generated always as (nullif(regexp_replace(coalesce(telefone,''), '\D', '', 'g'), '')) stored,
  email text,
  origem text not null check (origem in ('instagram','whatsapp','site')),
  etapa text not null default 'novo' check (etapa in ('novo','contato_feito','aula_experimental','negociando','matriculado','nao_matriculou')),
  modalidade_interesse_id uuid references public.modalidade(id) on delete set null,
  motivo_perda_id uuid,
  aluno_id uuid references public.aluno(id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, escola_id),
  foreign key (motivo_perda_id, escola_id) references public.motivo_perda(id, escola_id),
  check (motivo_perda_id is null or etapa = 'nao_matriculou')
);
create unique index lead_escola_telefone_uk on public.lead(escola_id, telefone_digitos) where telefone_digitos is not null;
create index lead_escola_etapa_idx on public.lead(escola_id, etapa);
create index lead_modalidade_idx on public.lead(modalidade_interesse_id);
create index lead_motivo_idx on public.lead(motivo_perda_id, escola_id);
create index lead_aluno_idx on public.lead(aluno_id);
create trigger lead_updated before update on public.lead for each row execute function private.set_updated_at();

create table public.interacao_lead (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null,
  escola_id uuid not null,
  tipo text not null check (tipo in ('entrada','mensagem','ligacao','experimental','nota')),
  texto text,
  autor_id uuid default auth.uid() references auth.users(id) on delete set null,
  criado_em timestamptz not null default now(),
  foreign key (lead_id, escola_id) references public.lead(id, escola_id) on delete cascade
);
create index interacao_lead_lead_idx on public.interacao_lead(lead_id, escola_id, criado_em);
create index interacao_lead_escola_idx on public.interacao_lead(escola_id);
create index interacao_lead_autor_idx on public.interacao_lead(autor_id);

create table public.contato_aluno (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null,
  escola_id uuid not null,
  tipo text not null check (tipo in ('mensagem','ligacao','lembrete','cobranca')),
  texto text,
  autor_id uuid default auth.uid() references auth.users(id) on delete set null,
  criado_em timestamptz not null default now(),
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id) on delete cascade
);
create index contato_aluno_aluno_idx on public.contato_aluno(aluno_id, escola_id, criado_em);
create index contato_aluno_escola_idx on public.contato_aluno(escola_id);
create index contato_aluno_autor_idx on public.contato_aluno(autor_id);

create table public.item_aluno (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null,
  escola_id uuid not null,
  servico_id uuid,
  descricao text not null,
  valor numeric(12,2) not null check (valor >= 0),
  data date not null default current_date,
  criado_em timestamptz not null default now(),
  unique (id, escola_id),
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id) on delete cascade,
  foreign key (servico_id, escola_id) references public.servico(id, escola_id)
);
create index item_aluno_aluno_idx on public.item_aluno(aluno_id, escola_id);
create index item_aluno_escola_idx on public.item_aluno(escola_id);
create index item_aluno_servico_idx on public.item_aluno(servico_id, escola_id);

create table public.documento_aluno (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null,
  escola_id uuid not null,
  nome text not null,
  arquivo_path text not null,
  criado_em timestamptz not null default now(),
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id) on delete cascade
);
create index documento_aluno_aluno_idx on public.documento_aluno(aluno_id, escola_id);
create index documento_aluno_escola_idx on public.documento_aluno(escola_id);

-- helpers
create function private.meus_alunos() returns setof uuid
language sql stable security definer set search_path = ''
as $$ select aluno_id from public.aluno_escola where escola_id in (select private.minhas_escolas()) $$;

create function private.pode_no_aluno(p_aluno uuid, p_acao text) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.aluno_escola ae where ae.aluno_id = p_aluno and private.pode(ae.escola_id, p_acao)
) $$;

-- busca na federacao (telefone/CPF) para evitar cadastro duplicado
create function public.buscar_aluno_federacao(p_telefone text, p_cpf text)
returns table (id uuid, nome text, data_nascimento date, ja_nesta_escola boolean)
language sql stable security definer set search_path = ''
as $$
  select a.id, a.nome, a.data_nascimento,
         exists (select 1 from public.aluno_escola ae where ae.aluno_id = a.id and ae.escola_id in (select private.minhas_escolas()))
  from public.aluno a
  where a.federacao_id in (select private.minhas_federacoes())
    and private.pode_alguma('cadastrar_aluno')
    and (
      (nullif(p_cpf,'') is not null and a.cpf = p_cpf)
      or (nullif(regexp_replace(coalesce(p_telefone,''), '\D','','g'),'') is not null
          and a.telefone_digitos = regexp_replace(p_telefone, '\D','','g'))
    )
  limit 5
$$;
revoke execute on function public.buscar_aluno_federacao(text, text) from public, anon;
grant execute on function public.buscar_aluno_federacao(text, text) to authenticated;

revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;

-- RLS
alter table public.aluno enable row level security;
alter table public.aluno_escola enable row level security;
alter table public.aluno_modalidade enable row level security;
alter table public.graduacao enable row level security;
alter table public.lead enable row level security;
alter table public.interacao_lead enable row level security;
alter table public.contato_aluno enable row level security;
alter table public.item_aluno enable row level security;
alter table public.documento_aluno enable row level security;

create policy aluno_select on public.aluno for select to authenticated
  using (id in (select private.meus_alunos()) or criado_por = (select auth.uid()));
create policy aluno_insert on public.aluno for insert to authenticated
  with check (criado_por = (select auth.uid()) and federacao_id in (select private.minhas_federacoes()) and private.pode_alguma('cadastrar_aluno'));
create policy aluno_update on public.aluno for update to authenticated
  using (private.pode_no_aluno(id, 'editar_aluno')) with check (private.pode_no_aluno(id, 'editar_aluno'));

create policy aluno_escola_select on public.aluno_escola for select to authenticated
  using (escola_id in (select private.minhas_escolas()));
create policy aluno_escola_insert on public.aluno_escola for insert to authenticated
  with check (private.pode(escola_id, 'cadastrar_aluno'));
create policy aluno_escola_update on public.aluno_escola for update to authenticated
  using (private.pode(escola_id, 'editar_aluno')) with check (private.pode(escola_id, 'editar_aluno'));

create policy aluno_modalidade_select on public.aluno_modalidade for select to authenticated
  using (escola_id in (select private.minhas_escolas()));
create policy aluno_modalidade_write on public.aluno_modalidade for all to authenticated
  using (private.pode(escola_id, 'editar_aluno')) with check (private.pode(escola_id, 'editar_aluno'));

-- graduacao: historico visivel em qualquer escola onde o aluno esta vinculado
create policy graduacao_select on public.graduacao for select to authenticated
  using (aluno_id in (select private.meus_alunos()));
create policy graduacao_insert on public.graduacao for insert to authenticated
  with check (private.pode(escola_id, 'registrar_graduacao'));
create policy graduacao_delete on public.graduacao for delete to authenticated
  using (private.pode(escola_id, 'editar_aluno'));

do $$
declare t text;
begin
  foreach t in array array['lead','interacao_lead','contato_aluno','item_aluno','documento_aluno']
  loop
    execute format('create policy %I on public.%I for select to authenticated using (escola_id in (select private.minhas_escolas()))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (private.pode(escola_id, %L))', t || '_insert', t, 'editar_aluno');
    execute format('create policy %I on public.%I for update to authenticated using (private.pode(escola_id, %L)) with check (private.pode(escola_id, %L))', t || '_update', t, 'editar_aluno', 'editar_aluno');
    execute format('create policy %I on public.%I for delete to authenticated using (private.pode(escola_id, %L))', t || '_delete', t, 'editar_aluno');
  end loop;
end $$;
