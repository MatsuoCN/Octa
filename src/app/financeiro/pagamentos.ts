import { getAlunos, getDataDeReferencia, getFormasAceitas, getParcelas } from "@/lib/api";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import type { FormaPagamento } from "@/types";

/** Formas aceitas no lançamento manual. */
export async function buscarFormasAceitas(): Promise<FormaPagamento[]> {
  const formas = await getFormasAceitas();
  return (Object.keys(formas) as FormaPagamento[]).filter((f) => formas[f]);
}

/** Parcelas que podem receber pagamento: atrasadas e as que vencem neste mês. */
export async function buscarParcelasEmAberto(alunoId?: string) {
  const [parcelas, alunos, hoje] = await Promise.all([getParcelas({ alunoId }), getAlunos(), getDataDeReferencia()]);
  const nomes = new Map(alunos.map((a) => [a.id, a.nome]));
  return parcelas
    .filter((p) => nomes.has(p.alunoId))
    .filter((p) => p.situacao === "atrasada" || (p.situacao === "a_vencer" && (alunoId || p.vencimento.slice(0, 7) <= hoje.slice(0, 7))))
    .map((p) => ({ id: p.id, valor: p.valor, rotulo: `${nomes.get(p.alunoId)} · ${formatarData(p.vencimento)} · ${formatarMoeda(p.valor)}` }));
}
