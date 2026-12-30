"use server";

import { executar } from "@/lib/acoes";
import { alternarCadastro, removerPublicacao, salvarCadastro } from "@/lib/api";
import { CADASTROS, type ItemCadastro } from "@/lib/cadastros";

export async function salvar(nome: string, dados: Record<string, unknown> & { id?: string }) {
  const cadastro = CADASTROS[nome];
  if (!cadastro) return { ok: false as const, mensagem: "Cadastro desconhecido." };
  const faltando = cadastro.campos.find((c) => !c.opcional && !String(dados[c.nome] ?? "").trim());
  const erro = faltando ? `Preencha: ${faltando.rotulo}.` : cadastro.validar?.(dados as ItemCadastro);
  if (erro) return { ok: false as const, mensagem: erro };
  return executar(cadastro.permissao, async () => (await salvarCadastro(nome, dados)).id);
}

export async function alternar(nome: string, id: string) {
  const cadastro = CADASTROS[nome];
  if (!cadastro) return { ok: false as const, mensagem: "Cadastro desconhecido." };
  return executar(cadastro.permissao, async () => {
    await alternarCadastro(nome, id);
  });
}

export async function remover(id: string) {
  return executar(CADASTROS.feed.permissao, async () => {
    await removerPublicacao(id);
  });
}
