"use server";

import { conferirExistentes, getArquivosDeExemplo } from "@/lib/api";
import type { AlunoImportado } from "@/lib/importacao/dados";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";

export async function buscarExemplos() {
  return getArquivosDeExemplo();
}

export async function conferir(alunos: AlunoImportado[]) {
  // Sem permissão, não revela quem já é aluno.
  if (!pode(await buscarPerfilAtual(), "importar_dados")) return {};
  return conferirExistentes(alunos.map(({ chave, cpf, telefone, nome, nascimento }) => ({ chave, cpf, telefone, nome, nascimento })));
}
