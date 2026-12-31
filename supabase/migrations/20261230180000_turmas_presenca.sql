-- TURMAS E PRESENCA

create table public.turma (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  modalidade_id uuid not null references public.modalidade(id),
  dia_semana smallint not null check (dia_semana between 0 and 5),
  horario time not null,
  duracao_minutos integer not null check (duracao_minutos > 0),
  capacidade integer not null check (capacidade > 0),
  instrutor_id uuid,
  sala_id uuid,
  inativa boolean not null default false,
  criado_em timestamptz not null default now(),
  unique (id, escola_id),
  foreign key (instrutor_id, escola_id) references public.instrutor(id, escola_id),
  foreign key (sala_id, escola_id) references public.sala(id, escola_id)
);
create index turma_escola_dia_idx on public.turma(escola_id, dia_semana, horario);
create index turma_modalidade_idx on public.turma(modalidade_id);
create index turma_instrutor_idx on public.turma(instrutor_id, escola_id);
create index turma_sala_idx on public.turma(sala_id, escola_id);

create table public.aluno_turma (
  aluno_id uuid not null,
  turma_id uuid not null,
  escola_id uuid not null,
  criado_em timestamptz not null default now(),
  primary key (aluno_id, turma_id),
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id) on delete cascade,
  foreign key (turma_id, escola_id) references public.turma(id, escola_id) on delete cascade
);
create index aluno_turma_turma_idx on public.aluno_turma(turma_id, escola_id);
create index aluno_turma_aluno_idx on public.aluno_turma(aluno_id, escola_id);
create index aluno_turma_escola_idx on public.aluno_turma(escola_id);

create table public.lista_espera (
  aluno_id uuid not null,
  turma_id uuid not null,
  escola_id uuid not null,
  criado_em timestamptz not null default now(),
  primary key (aluno_id, turma_id),
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id) on delete cascade,
  foreign key (turma_id, escola_id) references public.turma(id, escola_id) on delete cascade
);
create index lista_espera_turma_idx on public.lista_espera(turma_id, escola_id, criado_em);
create index lista_espera_aluno_idx on public.lista_espera(aluno_id, escola_id);
create index lista_espera_escola_idx on public.lista_espera(escola_id);

create table public.chamada (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null,
  escola_id uuid not null,
  data date not null,
  instrutor_id uuid,
  substituido_id uuid,
  criado_em timestamptz not null default now(),
  unique (turma_id, data),
  unique (id, escola_id),
  foreign key (turma_id, escola_id) references public.turma(id, escola_id) on delete cascade,
  foreign key (instrutor_id, escola_id) references public.instrutor(id, escola_id),
  foreign key (substituido_id, escola_id) references public.instrutor(id, escola_id)
);
create index chamada_escola_data_idx on public.chamada(escola_id, data);
create index chamada_instrutor_idx on public.chamada(instrutor_id, escola_id);
create index chamada_substituido_idx on public.chamada(substituido_id, escola_id);

create table public.chamada_presenca (
  chamada_id uuid not null,
  aluno_id uuid not null,
  escola_id uuid not null,
  primary key (chamada_id, aluno_id),
  foreign key (chamada_id, escola_id) references public.chamada(id, escola_id) on delete cascade,
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id) on delete cascade
);
create index chamada_presenca_aluno_idx on public.chamada_presenca(aluno_id, escola_id);
create index chamada_presenca_escola_idx on public.chamada_presenca(escola_id);

alter table public.turma enable row level security;
alter table public.aluno_turma enable row level security;
alter table public.lista_espera enable row level security;
alter table public.chamada enable row level security;
alter table public.chamada_presenca enable row level security;

do $$
declare r record;
begin
  for r in select * from (values
    ('turma','cadastrar_turma'),('aluno_turma','editar_aluno'),('lista_espera','editar_aluno'),
    ('chamada','fazer_chamada'),('chamada_presenca','fazer_chamada')
  ) as v(t, acao)
  loop
    execute format('create policy %I on public.%I for select to authenticated using (escola_id in (select private.minhas_escolas()))', r.t || '_select', r.t);
    execute format('create policy %I on public.%I for insert to authenticated with check (private.pode(escola_id, %L))', r.t || '_insert', r.t, r.acao);
    execute format('create policy %I on public.%I for update to authenticated using (private.pode(escola_id, %L)) with check (private.pode(escola_id, %L))', r.t || '_update', r.t, r.acao, r.acao);
    execute format('create policy %I on public.%I for delete to authenticated using (private.pode(escola_id, %L))', r.t || '_delete', r.t, r.acao);
  end loop;
end $$;
