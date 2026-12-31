-- ORGANIZACAO E CATALOGO
-- Federacao agrupa escolas e e dona do catalogo de modalidades/niveis (o historico de
-- graduacao do aluno atravessa escolas). Todo o resto e por escola.

create table public.federacao (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  criado_por uuid default auth.uid() references auth.users(id) on delete set null,
  criado_em timestamptz not null default now()
);
create index federacao_criado_por_idx on public.federacao(criado_por);

alter table public.escola
  add column federacao_id uuid not null references public.federacao(id),
  add column uf char(2),
  add column cnpj text,
  add column cep text,
  add column endereco text,
  add column telefone text,
  add column email text;
create index escola_federacao_id_idx on public.escola(federacao_id);

alter table public.usuario_escola add column ativo boolean not null default true;

create table public.permissao (
  escola_id uuid not null references public.escola(id) on delete cascade,
  papel text not null check (papel in ('dono','gestor','instrutor','recepcao')),
  acao text not null,
  primary key (escola_id, papel, acao)
);

-- funcoes auxiliares
create or replace function private.minhas_escolas() returns setof uuid
language sql stable security definer set search_path = ''
as $$ select escola_id from public.usuario_escola where usuario_id = (select auth.uid()) and ativo $$;

create function private.minhas_federacoes() returns setof uuid
language sql stable security definer set search_path = ''
as $$ select federacao_id from public.escola where id in (select private.minhas_escolas()) $$;

create function private.e_admin_federacao(p_fed uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.federacao f where f.id = p_fed and f.criado_por = (select auth.uid()))
      or exists (
        select 1 from public.usuario_escola ue join public.escola e on e.id = ue.escola_id
        where ue.usuario_id = (select auth.uid()) and ue.ativo and ue.papel = 'dono' and e.federacao_id = p_fed
      )
$$;

-- permissao por acao (matriz editavel por escola, espelha src/lib/permissoes.ts)
create function private.pode(p_escola uuid, p_acao text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.usuario_escola ue
    join public.permissao p on p.escola_id = ue.escola_id and p.papel = ue.papel
    where ue.usuario_id = (select auth.uid()) and ue.escola_id = p_escola and ue.ativo and p.acao = p_acao
  )
$$;

create function private.pode_alguma(p_acao text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.usuario_escola ue
    join public.permissao p on p.escola_id = ue.escola_id and p.papel = ue.papel
    where ue.usuario_id = (select auth.uid()) and ue.ativo and p.acao = p_acao
  )
$$;

-- catalogo da federacao
create table public.modalidade (
  id uuid primary key default gen_random_uuid(),
  federacao_id uuid not null references public.federacao(id) on delete cascade,
  nome text not null,
  cor text not null default '#4A4442',
  usa_graduacao boolean not null default true,
  ativo boolean not null default true,
  unique (federacao_id, nome)
);

create table public.nivel_graduacao (
  modalidade_id uuid not null references public.modalidade(id) on delete cascade,
  ordem integer not null check (ordem between 1 and 99),
  nome text not null,
  primary key (modalidade_id, ordem)
);

-- cadastros da escola
create table public.sala (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  nome text not null,
  capacidade integer not null check (capacidade > 0),
  ativo boolean not null default true,
  unique (id, escola_id)
);
create index sala_escola_id_idx on public.sala(escola_id);

create table public.instrutor (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  nome text not null,
  titulo text not null default 'Instrutor' check (titulo in ('Mestre','Instrutor')),
  ativo boolean not null default true,
  unique (id, escola_id)
);
create index instrutor_escola_id_idx on public.instrutor(escola_id);

create table public.instrutor_modalidade (
  instrutor_id uuid not null,
  escola_id uuid not null,
  modalidade_id uuid not null references public.modalidade(id) on delete cascade,
  primary key (instrutor_id, modalidade_id),
  foreign key (instrutor_id, escola_id) references public.instrutor(id, escola_id) on delete cascade
);
create index instrutor_modalidade_escola_idx on public.instrutor_modalidade(escola_id);
create index instrutor_modalidade_mod_idx on public.instrutor_modalidade(modalidade_id);

create table public.escola_modalidade_desativada (
  escola_id uuid not null references public.escola(id) on delete cascade,
  modalidade_id uuid not null references public.modalidade(id) on delete cascade,
  primary key (escola_id, modalidade_id)
);
create index escola_modalidade_desativada_mod_idx on public.escola_modalidade_desativada(modalidade_id);

alter table public.usuario_escola add column instrutor_id uuid references public.instrutor(id) on delete set null;
create index usuario_escola_instrutor_idx on public.usuario_escola(instrutor_id);

create table public.convite_equipe (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  nome text not null,
  email text not null,
  papel text not null check (papel in ('dono','gestor','instrutor','recepcao')),
  instrutor_id uuid references public.instrutor(id) on delete set null,
  criado_em timestamptz not null default now(),
  aceito_em timestamptz,
  unique (escola_id, email)
);
create index convite_equipe_instrutor_idx on public.convite_equipe(instrutor_id);

create table public.plano (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  nome text not null,
  valor_mensal numeric(12,2) not null check (valor_mensal > 0),
  quantidade_modalidades integer not null check (quantidade_modalidades between 1 and 8),
  aulas_por_semana integer check (aulas_por_semana > 0),
  vigencia text not null check (vigencia in ('mensal','semestral','anual')),
  ativo boolean not null default true,
  unique (id, escola_id)
);
create index plano_escola_id_idx on public.plano(escola_id);

create table public.servico (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  nome text not null,
  tipo text not null check (tipo in ('Aula particular','Curso intensivo','Curso terapêutico')),
  valor numeric(12,2) not null check (valor > 0),
  duracao_minutos integer not null check (duracao_minutos > 0),
  ativo boolean not null default true,
  unique (id, escola_id)
);
create index servico_escola_id_idx on public.servico(escola_id);

create table public.cupom (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  codigo text not null,
  tipo text not null check (tipo in ('percentual','fixo')),
  valor numeric(12,2) not null check (valor > 0),
  validade date not null,
  limite integer not null check (limite > 0),
  usos integer not null default 0 check (usos >= 0),
  ativo boolean not null default true,
  unique (escola_id, codigo),
  unique (id, escola_id),
  check (tipo <> 'percentual' or valor <= 100)
);

create table public.cupom_plano (
  cupom_id uuid not null,
  plano_id uuid not null,
  escola_id uuid not null,
  primary key (cupom_id, plano_id),
  foreign key (cupom_id, escola_id) references public.cupom(id, escola_id) on delete cascade,
  foreign key (plano_id, escola_id) references public.plano(id, escola_id) on delete cascade
);
create index cupom_plano_cupom_idx on public.cupom_plano(cupom_id, escola_id);
create index cupom_plano_plano_idx on public.cupom_plano(plano_id, escola_id);
create index cupom_plano_escola_idx on public.cupom_plano(escola_id);

create table public.meta (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  mes text not null check (mes ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  matriculas integer not null check (matriculas > 0),
  receita numeric(12,2) not null check (receita > 0),
  ativos integer not null check (ativos > 0),
  ativo boolean not null default true,
  unique (escola_id, mes)
);

create table public.motivo_encerramento (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  nome text not null,
  ativo boolean not null default true,
  unique (id, escola_id)
);
create index motivo_encerramento_escola_idx on public.motivo_encerramento(escola_id);

create table public.motivo_perda (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  nome text not null,
  ativo boolean not null default true,
  unique (id, escola_id)
);
create index motivo_perda_escola_idx on public.motivo_perda(escola_id);

create table public.template_mensagem (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  tipo text not null check (tipo in ('cobranca','boas_vindas','lembrete_aula','aniversario')),
  nome text not null,
  texto text not null,
  unique (escola_id, tipo)
);

create table public.modelo_contrato (
  escola_id uuid not null references public.escola(id) on delete cascade,
  chave text not null,
  nome text not null,
  texto text not null,
  primary key (escola_id, chave)
);

create table public.forma_pagamento_escola (
  escola_id uuid not null references public.escola(id) on delete cascade,
  forma text not null check (forma in ('cartao_recorrente','pix','dinheiro','maquininha')),
  aceita boolean not null default true,
  primary key (escola_id, forma)
);

create table public.ajuste_escola (
  escola_id uuid primary key references public.escola(id) on delete cascade,
  banco text, agencia text, conta text, titular text,
  notif_vencimento boolean not null default true,
  notif_dias_antes integer not null default 3 check (notif_dias_antes between 0 and 30),
  notif_atraso boolean not null default true,
  notif_aula boolean not null default true
);

-- dados iniciais de toda escola nova
create function private.semear_escola() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  acoes text[] := array['ver_inicio','ver_alunos','ver_turmas','ver_financeiro','ver_administrativo','ver_configuracoes',
    'cadastrar_aluno','editar_aluno','registrar_graduacao','trocar_plano','cadastrar_turma','fazer_chamada',
    'lancar_pagamento','cobrar_aluno','fechar_caixa','reabrir_caixa','configurar_modalidades','gerenciar_usuarios',
    'importar_dados','desfazer_importacao'];
begin
  insert into public.permissao (escola_id, papel, acao)
  select new.id, 'dono', a from unnest(acoes) a
  union all select new.id, 'gestor', a from unnest(acoes) a where a not in ('reabrir_caixa','desfazer_importacao','gerenciar_usuarios')
  union all select new.id, 'instrutor', a from unnest(array['ver_inicio','ver_alunos','ver_turmas','fazer_chamada','registrar_graduacao']) a
  union all select new.id, 'recepcao', a from unnest(array['ver_inicio','ver_alunos','ver_turmas','ver_financeiro','cadastrar_aluno','editar_aluno','trocar_plano','lancar_pagamento','cobrar_aluno','fechar_caixa']) a;

  insert into public.motivo_encerramento (escola_id, nome)
  select new.id, n from unnest(array['Mudança de cidade','Financeiro','Horário','Lesão ou saúde','Insatisfação','Outro']) n;

  insert into public.motivo_perda (escola_id, nome)
  select new.id, n from unnest(array['Preço','Horário não atende','Distância','Escolheu outra atividade','Sem retorno','Saúde / liberação médica']) n;

  insert into public.template_mensagem (escola_id, tipo, nome, texto) values
    (new.id, 'cobranca', 'Cobrança', 'Olá, {nome}! Tudo bem? Aqui é da {escola}. Consta em aberto {valor}, com vencimento em {vencimento}. Para pagar: {link}. Se já pagou, desconsidere.'),
    (new.id, 'boas_vindas', 'Boas-vindas', 'Olá, {nome}! Que bom ter você na {escola}. Qualquer dúvida, é só responder por aqui.'),
    (new.id, 'lembrete_aula', 'Lembrete de aula', 'Olá, {nome}! Passando para lembrar da sua aula de hoje na {escola}.'),
    (new.id, 'aniversario', 'Aniversário', 'Feliz aniversário, {nome}! Um abraço de toda a {escola}.');

  insert into public.modelo_contrato (escola_id, chave, nome, texto) values
    (new.id, 'mensal', 'Contrato mensal', E'CONTRATO DE PRESTAÇÃO DE SERVIÇOS\n\n{escola} e {nome}, CPF {cpf}, combinam o plano {plano}, de vigência {vigencia}, no valor de {valor} por mês, com vencimento em {vencimento}.\n\nO cancelamento pode ser pedido a qualquer momento na recepção.'),
    (new.id, 'anual', 'Contrato anual', E'CONTRATO ANUAL\n\n{escola} e {nome}, CPF {cpf}, combinam o plano {plano} por 12 meses, em 12 parcelas de {valor}, com vencimento em {vencimento}.');

  insert into public.forma_pagamento_escola (escola_id, forma)
  select new.id, f from unnest(array['cartao_recorrente','pix','dinheiro','maquininha']) f;

  insert into public.ajuste_escola (escola_id) values (new.id);
  return new;
end $$;

create trigger escola_semear after insert on public.escola
for each row execute function private.semear_escola();

-- catalogo Pa-Kua (8 modalidades, 10 niveis). Chamar sob demanda: select private.semear_modalidades_pakua('<federacao_id>');
create function private.semear_modalidades_pakua(p_federacao uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare m record; ids uuid;
begin
  for m in select * from (values
    ('Arte Marcial','#A51F24'),('Arqueria','#B9832F'),('Acrobacia','#C2571A'),('Armas de Corte','#4A4442'),
    ('Tai Chi','#2E6B4B'),('Sintonia','#6B4FA0'),('Pa-Kua Ritmo','#C23A73'),('Pa-Kua Chi','#2F6A8F')
  ) as t(nome, cor) loop
    insert into public.modalidade (federacao_id, nome, cor) values (p_federacao, m.nome, m.cor)
    on conflict (federacao_id, nome) do nothing returning id into ids;
    if ids is not null then
      insert into public.nivel_graduacao (modalidade_id, ordem, nome)
      select ids, o, n from unnest(array['Branca','Amarela','Laranja','Verde','Cinza','Azul','Vermelha','Preta I grau','Preta II grau','Preta III grau'])
        with ordinality as x(n, o);
    end if;
    ids := null;
  end loop;
end $$;

revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;

-- RLS
alter table public.federacao enable row level security;
alter table public.permissao enable row level security;
alter table public.modalidade enable row level security;
alter table public.nivel_graduacao enable row level security;
alter table public.convite_equipe enable row level security;
alter table public.ajuste_escola enable row level security;

create policy federacao_select on public.federacao for select to authenticated
  using (id in (select private.minhas_federacoes()) or criado_por = (select auth.uid()));
create policy federacao_insert on public.federacao for insert to authenticated
  with check (criado_por = (select auth.uid()));
create policy federacao_update on public.federacao for update to authenticated
  using (private.e_admin_federacao(id)) with check (private.e_admin_federacao(id));

drop policy escola_insert on public.escola;
create policy escola_insert on public.escola for insert to authenticated
  with check (criado_por = (select auth.uid()) and federacao_id in (select id from public.federacao));

create policy modalidade_select on public.modalidade for select to authenticated
  using (federacao_id in (select id from public.federacao));
create policy modalidade_insert on public.modalidade for insert to authenticated
  with check (private.e_admin_federacao(federacao_id));
create policy modalidade_update on public.modalidade for update to authenticated
  using (private.e_admin_federacao(federacao_id)) with check (private.e_admin_federacao(federacao_id));
create policy modalidade_delete on public.modalidade for delete to authenticated
  using (private.e_admin_federacao(federacao_id));

create policy nivel_select on public.nivel_graduacao for select to authenticated
  using (modalidade_id in (select id from public.modalidade));
create policy nivel_write on public.nivel_graduacao for all to authenticated
  using (exists (select 1 from public.modalidade m where m.id = modalidade_id and private.e_admin_federacao(m.federacao_id)))
  with check (exists (select 1 from public.modalidade m where m.id = modalidade_id and private.e_admin_federacao(m.federacao_id)));

create policy permissao_select on public.permissao for select to authenticated
  using (escola_id in (select private.minhas_escolas()));
create policy permissao_write on public.permissao for all to authenticated
  using (private.pode(escola_id, 'gerenciar_usuarios')) with check (private.pode(escola_id, 'gerenciar_usuarios'));

create policy convite_equipe_all on public.convite_equipe for all to authenticated
  using (private.pode(escola_id, 'gerenciar_usuarios')) with check (private.pode(escola_id, 'gerenciar_usuarios'));

create policy ajuste_escola_all on public.ajuste_escola for all to authenticated
  using (private.pode(escola_id, 'ver_configuracoes')) with check (private.pode(escola_id, 'ver_configuracoes'));

-- cadastros da escola: todos da escola leem; escreve quem pode 'configurar_modalidades'
do $$
declare t text;
begin
  foreach t in array array['sala','instrutor','instrutor_modalidade','escola_modalidade_desativada','plano','servico',
    'cupom','cupom_plano','meta','motivo_encerramento','motivo_perda','template_mensagem','modelo_contrato','forma_pagamento_escola']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (escola_id in (select private.minhas_escolas()))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (private.pode(escola_id, %L))', t || '_insert', t, 'configurar_modalidades');
    execute format('create policy %I on public.%I for update to authenticated using (private.pode(escola_id, %L)) with check (private.pode(escola_id, %L))', t || '_update', t, 'configurar_modalidades', 'configurar_modalidades');
    execute format('create policy %I on public.%I for delete to authenticated using (private.pode(escola_id, %L))', t || '_delete', t, 'configurar_modalidades');
  end loop;
end $$;
