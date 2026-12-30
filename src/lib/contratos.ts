/** Regras de contrato, em funções puras. */
import type { Vigencia } from "@/types";

export const MENSALIDADES: Record<Vigencia, number> = { mensal: 3, semestral: 6, anual: 12 };

/** Os próximos `quantos` vencimentos no dia escolhido, a partir de `hoje` (AAAA-MM-DD). */
export function vencimentos(hoje: string, dia: number, quantos: number): string[] {
  const [ano, mes, diaHoje] = hoje.split("-").map(Number);
  const primeiro = dia >= diaHoje ? mes - 1 : mes;
  return Array.from({ length: quantos }, (_, i) => new Date(Date.UTC(ano, primeiro + i, dia)).toISOString().slice(0, 10));
}

/**
 * Valor proporcional de uma troca de plano, pelos dias até o próximo vencimento num mês de 30.
 * Positivo: cobrar. Negativo: crédito para o aluno.
 */
export function proporcional(valorAtual: number, valorNovo: number, diasRestantes: number): number {
  const dias = Math.min(30, Math.max(0, diasRestantes));
  return Math.round(((valorNovo - valorAtual) * dias * 100) / 30) / 100;
}

/** Dias de hoje até o próximo vencimento. */
export function diasAte(hoje: string, vencimento: string): number {
  return Math.round((Date.parse(vencimento) - Date.parse(hoje)) / 86_400_000);
}
