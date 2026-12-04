/**
 * Regras de modalidades e níveis de graduação (ADMIN-04), em funções puras.
 */
import type { Modalidade, NivelGraduacao } from "@/types";

/** Nome do nível de uma modalidade: nomeDoNivel(arteMarcial, 4) -> "Verde". Nível sem nome: "Nível 4". */
export function nomeDoNivel(modalidade: Pick<Modalidade, "niveis"> | undefined, nivel: number): string {
  return modalidade?.niveis.find((n) => n.ordem === nivel)?.nome ?? `Nível ${nivel}`;
}

/** Renumera na ordem da lista: o primeiro vira 1, o segundo 2... */
export function renumerar(niveis: Pick<NivelGraduacao, "nome">[]): NivelGraduacao[] {
  return niveis.map((n, i) => ({ ordem: i + 1, nome: n.nome }));
}

/** Move o nível da posição `de` para `para` e renumera. Mantém os outros campos de cada item. */
export function moverNivel<T extends NivelGraduacao>(niveis: T[], de: number, para: number): T[] {
  if (para < 0 || para >= niveis.length) return niveis;
  const copia = [...niveis];
  const [item] = copia.splice(de, 1);
  copia.splice(para, 0, item);
  return copia.map((n, i) => ({ ...n, ordem: i + 1 }));
}

/**
 * Confere a lista de níveis. Devolve um erro por posição (vazio = pode salvar)
 * e um erro geral, se houver.
 */
export function validarNiveis(niveis: NivelGraduacao[]): { porNivel: Record<number, string>; geral?: string } {
  const porNivel: Record<number, string> = {};
  const vistos = new Map<string, number>();

  niveis.forEach((n, i) => {
    const nome = n.nome.trim();
    if (!nome) porNivel[i] = "Dê um nome ao nível.";
    else if (nome.length > 40) porNivel[i] = "Nome muito longo (até 40 letras).";
    else {
      const chave = nome.toLocaleLowerCase("pt-BR");
      if (vistos.has(chave)) porNivel[i] = "Já existe um nível com esse nome.";
      vistos.set(chave, i);
    }
  });

  return { porNivel, geral: niveis.length === 0 ? "A modalidade precisa de pelo menos um nível." : undefined };
}

export function niveisValidos(niveis: NivelGraduacao[]): boolean {
  const { porNivel, geral } = validarNiveis(niveis);
  return !geral && Object.keys(porNivel).length === 0;
}

/** Limpa os nomes e renumera antes de salvar. */
export function prepararNiveis(niveis: NivelGraduacao[]): NivelGraduacao[] {
  return renumerar(niveis.map((n) => ({ nome: n.nome.trim().replace(/\s+/g, " ") })));
}
