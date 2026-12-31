-- Ajustes apontados pelos advisors: indices nas FKs compostas e policies "for all" sobrepostas ao select

create index chamada_turma_idx on public.chamada(turma_id, escola_id);
create index chamada_presenca_chamada_idx on public.chamada_presenca(chamada_id, escola_id);
create index contrato_modalidade_contrato_idx on public.contrato_modalidade(contrato_id, escola_id);
create index contrato_versao_contrato_idx on public.contrato_versao(contrato_id, escola_id);
create index graduacao_aluno_escola_idx on public.graduacao(aluno_id, escola_id);
create index instrutor_modalidade_instrutor_idx on public.instrutor_modalidade(instrutor_id, escola_id);
create index parcela_contrato_idx on public.parcela(contrato_id, escola_id);

-- aluno_modalidade
drop policy aluno_modalidade_write on public.aluno_modalidade;
create policy aluno_modalidade_insert on public.aluno_modalidade for insert to authenticated
  with check (private.pode(escola_id, 'editar_aluno'));
create policy aluno_modalidade_update on public.aluno_modalidade for update to authenticated
  using (private.pode(escola_id, 'editar_aluno')) with check (private.pode(escola_id, 'editar_aluno'));
create policy aluno_modalidade_delete on public.aluno_modalidade for delete to authenticated
  using (private.pode(escola_id, 'editar_aluno'));

-- nivel_graduacao
drop policy nivel_write on public.nivel_graduacao;
create policy nivel_insert on public.nivel_graduacao for insert to authenticated
  with check (exists (select 1 from public.modalidade m where m.id = modalidade_id and private.e_admin_federacao(m.federacao_id)));
create policy nivel_update on public.nivel_graduacao for update to authenticated
  using (exists (select 1 from public.modalidade m where m.id = modalidade_id and private.e_admin_federacao(m.federacao_id)))
  with check (exists (select 1 from public.modalidade m where m.id = modalidade_id and private.e_admin_federacao(m.federacao_id)));
create policy nivel_delete on public.nivel_graduacao for delete to authenticated
  using (exists (select 1 from public.modalidade m where m.id = modalidade_id and private.e_admin_federacao(m.federacao_id)));

-- permissao
drop policy permissao_write on public.permissao;
create policy permissao_insert on public.permissao for insert to authenticated
  with check (private.pode(escola_id, 'gerenciar_usuarios'));
create policy permissao_update on public.permissao for update to authenticated
  using (private.pode(escola_id, 'gerenciar_usuarios')) with check (private.pode(escola_id, 'gerenciar_usuarios'));
create policy permissao_delete on public.permissao for delete to authenticated
  using (private.pode(escola_id, 'gerenciar_usuarios'));
