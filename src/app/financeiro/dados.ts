import { getAlunos, getContratos, getDataDeReferencia, getParcelas } from "@/lib/api";

/** Parcelas e contratos só dos alunos da escola atual. */
export async function buscarFinanceiroDaEscola() {
  const [parcelas, contratos, alunos, hoje] = await Promise.all([getParcelas(), getContratos(), getAlunos(), getDataDeReferencia()]);
  const daEscola = new Set(alunos.map((a) => a.id));
  return {
    hoje,
    parcelas: parcelas.filter((p) => daEscola.has(p.alunoId)),
    contratos: contratos.filter((c) => daEscola.has(c.alunoId)),
  };
}
