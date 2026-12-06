"use server";

/**
 * Ações do cadastro completo do aluno (ALUNOS-04). Rodam no servidor; a janela chama direto.
 * Conferem permissão e campos de novo aqui, porque Server Actions podem ser chamadas sem passar pela tela.
 */
import { revalidatePath } from "next/cache";
import { ApiError, atualizarAluno, buscarEnderecoPorCep, getAluno } from "@/lib/api";
import { caminhoPerfil } from "@/lib/alunos";
import { soDigitos } from "@/lib/cadastroAluno";
import {
  montarAtualizacao,
  temErrosCadastroCompleto,
  validarCadastroCompleto,
  type CamposCadastroCompleto,
  type ErrosCadastroCompleto,
} from "@/lib/cadastroCompleto";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import type { EnderecoPorCep } from "@/types";

export type ResultadoCadastroCompleto =
  | { tipo: "salvo" }
  | { tipo: "invalido"; erros: ErrosCadastroCompleto }
  | { tipo: "erro"; mensagem: string };

function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ApiError && erro.status === 0) return "Sem conexão com o servidor. Tente de novo em instantes.";
  if (erro instanceof ApiError && erro.status === 404) return "Aluno não encontrado.";
  return "Não foi possível salvar agora. Tente de novo.";
}

export async function salvarCadastroCompleto(
  alunoId: string,
  campos: CamposCadastroCompleto,
): Promise<ResultadoCadastroCompleto> {
  try {
    if (!pode(await buscarPerfilAtual(), "editar_aluno")) {
      return { tipo: "erro", mensagem: "Seu perfil não pode editar o cadastro de alunos." };
    }

    const erros = validarCadastroCompleto(campos);
    if (temErrosCadastroCompleto(erros)) return { tipo: "invalido", erros };

    const aluno = await getAluno(alunoId);
    await atualizarAluno(alunoId, montarAtualizacao(campos, aluno));

    // "layout" atualiza o cabeçalho do perfil e a aba aberta, sem recarregar a página.
    revalidatePath(caminhoPerfil(alunoId), "layout");
    revalidatePath("/alunos");
    return { tipo: "salvo" };
  } catch (erro) {
    return { tipo: "erro", mensagem: mensagemDeErro(erro) };
  }
}

export type ResultadoCep = { tipo: "ok"; endereco: EnderecoPorCep } | { tipo: "erro"; mensagem: string };

export async function consultarCep(cep: string): Promise<ResultadoCep> {
  if (soDigitos(cep).length !== 8) return { tipo: "erro", mensagem: "O CEP tem 8 números." };
  try {
    return { tipo: "ok", endereco: await buscarEnderecoPorCep(cep) };
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      return { tipo: "erro", mensagem: "CEP não encontrado. Preencha o endereço à mão." };
    }
    return { tipo: "erro", mensagem: "Não foi possível buscar o CEP agora. Preencha à mão." };
  }
}
