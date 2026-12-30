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

/** Números de um mês (AAAA-MM). "Carteira" = tudo que ainda não foi pago nem cancelado, mais o pago. */
export function resumoDoMes(parcelas: Parcela[], mes: string) {
  const validas = parcelas.filter((p) => p.situacao !== "cancelada");
  const doMes = validas.filter((p) => p.vencimento.startsWith(mes));
  const recebidas = validas.filter((p) => p.situacao === "paga" && p.pagaEm?.startsWith(mes));
  const atrasadas = validas.filter((p) => p.situacao === "atrasada" && p.vencimento.slice(0, 7) <= mes);
  const carteira = somar(validas.filter((p) => p.vencimento.slice(0, 7) <= mes));
  const previsto = somar(doMes);
  return {
    recebido: somar(recebidas),
    previsto,
    aReceber: somar(doMes.filter((p) => p.situacao === "a_vencer")),
    atrasado: somar(atrasadas),
    percentualRecebido: previsto ? Math.round((somar(recebidas) / previsto) * 100) : 0,
    percentualAtraso: carteira ? Math.round((somar(atrasadas) / carteira) * 1000) / 10 : 0,
    porForma: (Object.keys(FORMAS) as FormaPagamento[]).map((forma) => ({
      forma,
      valor: somar(recebidas.filter((p) => p.formaPagamento === forma)),
    })),
  };
}
