/** Regras do financeiro, em funções puras. */
import type { FormaPagamento, Parcela, SituacaoParcela } from "@/types";

export const FORMAS: Record<FormaPagamento, string> = {
  cartao_recorrente: "Cartão recorrente",
  pix: "PIX",
  dinheiro: "Dinheiro",
  maquininha: "Maquininha",
};

export const SITUACOES: Record<SituacaoParcela, { rotulo: string; classes: string }> = {
  paga: { rotulo: "Paga", classes: "bg-ok-soft text-ok" },
  a_vencer: { rotulo: "A vencer", classes: "bg-gold-soft text-gold" },
  atrasada: { rotulo: "Atrasada", classes: "bg-accent-soft text-accent" },
  cancelada: { rotulo: "Cancelada", classes: "bg-surface-2 text-muted" },
};

export const somar = (parcelas: { valor: number }[]) =>
  Math.round(parcelas.reduce((s, p) => s + p.valor, 0) * 100) / 100;

export function totaisPorSituacao(parcelas: Parcela[]) {
  return (Object.keys(SITUACOES) as SituacaoParcela[]).map((situacao) => {
    const lista = parcelas.filter((p) => p.situacao === situacao);
    return { situacao, quantidade: lista.length, valor: somar(lista) };
  });
}
