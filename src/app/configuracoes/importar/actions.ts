"use server";

import { executar } from "@/lib/acoes";
import { conferirExistentes, desfazerLote, getArquivosDeExemplo, importarNoLote, iniciarLote } from "@/lib/api";
import type { AlunoImportado } from "@/lib/importacao/dados";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual, buscarUsuarioExibido } from "@/lib/usuarioAtual";

export async function buscarExemplos() {
  return getArquivosDeExemplo();
}

export async function conferir(alunos: AlunoImportado[]) {
  // Sem permissão, não revela quem já é aluno.
  if (!pode(await buscarPerfilAtual(), "importar_dados")) return {};
  return conferirExistentes(alunos.map(({ chave, cpf, telefone, nome, nascimento }) => ({ chave, cpf, telefone, nome, nascimento })));
}

export async function comecar(origem: "nextfit" | "generica") {
  return executar("importar_dados", async () => iniciarLote(origem, (await buscarUsuarioExibido()).nome));
}

export async function importarParte(loteId: string, alunos: AlunoImportado[], mapaPlanos: Record<string, string>) {
  return executar("importar_dados", async () => {
    await importarNoLote(loteId, alunos, mapaPlanos);
  });
}

export async function desfazer(loteId: string) {
  return executar("desfazer_importacao", async () => {
    await desfazerLote(loteId);
  });
}
