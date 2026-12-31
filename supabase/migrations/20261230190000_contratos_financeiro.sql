-- CONTRATOS E FINANCEIRO

create table public.contrato (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  numero bigint generated always as identity,
  aluno_id uuid not null,
  plano_id uuid not null,
  valor_mensal numeric(12,2) not null check (valor_mensal >= 0),
  dia_vencimento smallint not null check (dia_vencimento between 1 and 31),
  inicio date not null,
  fim date,
  status text not null default 'ativo' check (status in ('ativo','trancado','encerrado')),
  forma_pagamento text not null check (forma_pagamento in ('cartao_recorrente','pix','dinheiro','maquininha')),
  criado_em timestamptz not null default now(),
  unique (id, escola_id),
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id),
  foreign key (plano_id, escola_id) references public.plano(id, escola_id),
  check (fim is null or fim >= inicio)
);
create unique index contrato_um_ativo_uk on public.contrato(aluno_id, escola_id) where status = 'ativo';
create index contrato_aluno_idx on public.contrato(aluno_id, escola_id);
create index contrato_plano_idx on public.contrato(plano_id, escola_id);
create index contrato_escola_idx on public.contrato(escola_id, status);

create table public.contrato_modalidade (
  contrato_id uuid not null,
  escola_id uuid not null,
  modalidade_id uuid not null references public.modalidade(id),
  primary key (contrato_id, modalidade_id),
  foreign key (contrato_id, escola_id) references public.contrato(id, escola_id) on delete cascade
);
create index contrato_modalidade_escola_idx on public.contrato_modalidade(escola_id);
create index contrato_modalidade_mod_idx on public.contrato_modalidade(modalidade_id);

create table public.contrato_versao (
  contrato_id uuid not null,
  escola_id uuid not null,
  versao integer not null,
  data date not null default current_date,
  descricao text,
  plano_id uuid,
  valor_mensal numeric(12,2),
  primary key (contrato_id, versao),
  foreign key (contrato_id, escola_id) references public.contrato(id, escola_id) on delete cascade,
  foreign key (plano_id, escola_id) references public.plano(id, escola_id)
);
create index contrato_versao_escola_idx on public.contrato_versao(escola_id);
create index contrato_versao_plano_idx on public.contrato_versao(plano_id, escola_id);

create table public.parcela (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  contrato_id uuid not null,
  aluno_id uuid not null,
  numero integer not null check (numero > 0),
  vencimento date not null,
  valor numeric(12,2) not null check (valor >= 0),
  situacao text not null default 'a_vencer' check (situacao in ('paga','a_vencer','atrasada','cancelada')),
  paga_em date,
  unique (id, escola_id),
  unique (contrato_id, numero),
  foreign key (contrato_id, escola_id) references public.contrato(id, escola_id) on delete cascade,
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id),
  check ((situacao = 'paga') = (paga_em is not null))
);
create index parcela_aluno_idx on public.parcela(aluno_id, escola_id, vencimento);
create index parcela_escola_venc_idx on public.parcela(escola_id, situacao, vencimento);

create table public.caixa (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  data date not null,
  status text not null default 'aberto' check (status in ('aberto','fechado')),
  dinheiro_contado numeric(12,2),
  justificativa text,
  reaberto boolean not null default false,
  unique (escola_id, data),
  unique (id, escola_id)
);

create table public.pagamento (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  aluno_id uuid not null,
  parcela_id uuid,
  caixa_id uuid,
  item_id uuid,
  forma text not null check (forma in ('cartao_recorrente','pix','dinheiro','maquininha')),
  valor numeric(12,2) not null check (valor > 0),
  descricao text,
  pago_em timestamptz not null default now(),
  registrado_por uuid default auth.uid() references auth.users(id) on delete set null,
  foreign key (aluno_id, escola_id) references public.aluno_escola(aluno_id, escola_id),
  foreign key (parcela_id, escola_id) references public.parcela(id, escola_id),
  foreign key (caixa_id, escola_id) references public.caixa(id, escola_id),
  foreign key (item_id, escola_id) references public.item_aluno(id, escola_id)
);
create index pagamento_aluno_idx on public.pagamento(aluno_id, escola_id);
create index pagamento_parcela_idx on public.pagamento(parcela_id, escola_id);
create index pagamento_caixa_idx on public.pagamento(caixa_id, escola_id);
create index pagamento_item_idx on public.pagamento(item_id, escola_id);
create index pagamento_escola_data_idx on public.pagamento(escola_id, pago_em);
create index pagamento_registrado_idx on public.pagamento(registrado_por);

create table public.lote_importacao (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.escola(id) on delete cascade,
  origem text not null check (origem in ('nextfit','generica')),
  quantidades jsonb not null default '{}'::jsonb,
  criados jsonb not null default '{}'::jsonb,
  desfeito boolean not null default false,
  criado_por uuid default auth.uid() references auth.users(id) on delete set null,
  criado_em timestamptz not null default now()
);
create index lote_importacao_escola_idx on public.lote_importacao(escola_id, criado_em);
create index lote_importacao_criado_por_idx on public.lote_importacao(criado_por);

-- resumo financeiro por aluno (atraso e proximo vencimento)
create view public.aluno_resumo_financeiro with (security_invoker = true) as
select p.aluno_id, p.escola_id,
  coalesce(sum(p.valor) filter (where p.situacao in ('a_vencer','atrasada') and p.vencimento < current_date), 0) as valor_em_atraso,
  min(p.vencimento) filter (where p.situacao in ('a_vencer','atrasada') and p.vencimento >= current_date) as proximo_vencimento
from public.parcela p
group by p.aluno_id, p.escola_id;

-- RLS
alter table public.contrato enable row level security;
alter table public.contrato_modalidade enable row level security;
alter table public.contrato_versao enable row level security;
alter table public.parcela enable row level security;
alter table public.caixa enable row level security;
alter table public.pagamento enable row level security;
alter table public.lote_importacao enable row level security;

do $$
declare r record;
begin
  for r in select * from (values
    ('contrato','ver_alunos','trocar_plano'),
    ('contrato_modalidade','ver_alunos','trocar_plano'),
    ('contrato_versao','ver_alunos','trocar_plano'),
    ('parcela','ver_financeiro','lancar_pagamento'),
    ('pagamento','ver_financeiro','lancar_pagamento'),
    ('lote_importacao','importar_dados','importar_dados')
  ) as v(t, ler, escrever)
  loop
    execute format('create policy %I on public.%I for select to authenticated using (private.pode(escola_id, %L))', r.t || '_select', r.t, r.ler);
    execute format('create policy %I on public.%I for insert to authenticated with check (private.pode(escola_id, %L))', r.t || '_insert', r.t, r.escrever);
    execute format('create policy %I on public.%I for update to authenticated using (private.pode(escola_id, %L)) with check (private.pode(escola_id, %L))', r.t || '_update', r.t, r.escrever, r.escrever);
  end loop;
end $$;

create policy parcela_delete on public.parcela for delete to authenticated using (private.pode(escola_id, 'lancar_pagamento'));
create policy contrato_delete on public.contrato for delete to authenticated using (private.pode(escola_id, 'trocar_plano'));
create policy contrato_modalidade_delete on public.contrato_modalidade for delete to authenticated using (private.pode(escola_id, 'trocar_plano'));
create policy lote_importacao_delete on public.lote_importacao for delete to authenticated using (private.pode(escola_id, 'desfazer_importacao'));
-- pagamento nao e apagado: estorno e feito por lancamento novo

create policy caixa_select on public.caixa for select to authenticated using (private.pode(escola_id, 'ver_financeiro'));
create policy caixa_insert on public.caixa for insert to authenticated with check (private.pode(escola_id, 'fechar_caixa'));
create policy caixa_update on public.caixa for update to authenticated
  using (private.pode(escola_id, 'fechar_caixa'))
  with check (case when reaberto then private.pode(escola_id, 'reabrir_caixa') else private.pode(escola_id, 'fechar_caixa') end);
