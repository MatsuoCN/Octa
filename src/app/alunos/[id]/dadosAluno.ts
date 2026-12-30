import { getAluno, getContratos, getDataDeReferencia, getModalidades, getParcelas, getPlanos, getTurmas } from "@/lib/api";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";

/** Tudo que as abas do perfil usam. null quando a busca falha. */
export async function buscarDadosDoAluno(id: string) {
  try {
    const [aluno, contratos, parcelas, planos, modalidades, turmas, hoje, perfil] = await Promise.all([
      getAluno(id),
      getContratos(id),
      getParcelas({ alunoId: id }),
      getPlanos({ todos: true }),
      getModalidades({ incluirDesativadas: true }),
      getTurmas(),
      getDataDeReferencia(),
      buscarPerfilAtual(),
    ]);
    return {
      aluno,
      contratos,
      parcelas,
      planos,
      modalidades,
      turmas,
      hoje,
      podeEditar: pode(perfil, "editar_aluno"),
      podeTrocarPlano: pode(perfil, "trocar_plano"),
      podePagar: pode(perfil, "lancar_pagamento"),
      podeCobrar: pode(perfil, "cobrar_aluno"),
    };
  } catch {
    return null;
  }
}
