/** Regras do cupom de desconto (ADMIN-11), em funções puras. */
export interface Cupom {
  id: string;
  codigo: string;
  tipo: "percentual" | "fixo";
  valor: number;
  validade: string;
  limite: number;
  usos: number;
  /** Vazio = vale em todos. */
  planoIds: string[];
  ativo: boolean;
}

export function aplicarCupom(
  cupom: Cupom | undefined,
  planoId: string,
  valorMensal: number,
  hoje: string,
): { ok: true; valor: number } | { ok: false; mensagem: string } {
  const erro = (mensagem: string) => ({ ok: false as const, mensagem });
  if (!cupom || !cupom.ativo) return erro("Cupom não encontrado.");
  if (cupom.validade < hoje) return erro("Este cupom venceu.");
  if (cupom.usos >= cupom.limite) return erro("Este cupom já atingiu o limite de uso.");
  if (cupom.planoIds?.length && !cupom.planoIds.includes(planoId)) return erro("Este cupom não vale para o plano escolhido.");
  const desconto = cupom.tipo === "percentual" ? (valorMensal * cupom.valor) / 100 : cupom.valor;
  return { ok: true, valor: Math.max(0, Math.round((valorMensal - desconto) * 100) / 100) };
}
