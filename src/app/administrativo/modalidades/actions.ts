"use server";

/**
 * Ações de Administrativo › Modalidades (ADMIN-04).
 * Conferem a permissão de novo aqui, porque Server Actions podem ser chamadas sem passar pela tela.
 */
import { revalidatePath } from "next/cache";
import { ApiError, definirModalidadeAtiva, salvarNiveisDaModalidade } from "@/lib/api";
import { niveisValidos, prepararNiveis } from "@/lib/modalidades";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import type { NivelGraduacao } from "@/types";

export type ResultadoModalidade = { ok: true } | { ok: false; mensagem: string };

const SEM_PERMISSAO: ResultadoModalidade = { ok: false, mensagem: "Seu perfil não pode alterar modalidades." };

function falha(erro: unknown): ResultadoModalidade {
  if (erro instanceof ApiError && erro.status === 0) return { ok: false, mensagem: "Sem conexão com o servidor. Tente de novo." };
  return { ok: false, mensagem: "Não foi possível salvar agora. Tente de novo." };
}

async function podeConfigurar() {
  return pode(await buscarPerfilAtual(), "configurar_modalidades");
}

/** Liga ou desliga a modalidade na escola. Atualiza o app todo: grade, filtros, matrícula e Início. */
export async function alternarModalidade(modalidadeId: string, ativa: boolean): Promise<ResultadoModalidade> {
  if (!(await podeConfigurar())) return SEM_PERMISSAO;
  try {
    await definirModalidadeAtiva(modalidadeId, ativa);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (erro) {
    return falha(erro);
  }
}

export async function salvarNiveis(modalidadeId: string, niveis: NivelGraduacao[]): Promise<ResultadoModalidade> {
  if (!(await podeConfigurar())) return SEM_PERMISSAO;
  const prontos = prepararNiveis(niveis);
  if (!niveisValidos(prontos)) return { ok: false, mensagem: "Confira os nomes dos níveis." };
  try {
    await salvarNiveisDaModalidade(modalidadeId, prontos);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (erro) {
    return falha(erro);
  }
}
