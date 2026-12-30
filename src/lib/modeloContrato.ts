/** Campos variáveis de textos prontos: modelo de contrato e mensagens. Funções puras. */

export const CAMPOS_CONTRATO = ["nome", "cpf", "plano", "valor", "vencimento", "vigencia", "escola"];
export const CAMPOS_MENSAGEM = ["nome", "valor", "vencimento", "link", "escola"];

export interface Trecho {
  texto: string;
  /** Campo escrito errado, para destacar na pré-visualização. */
  errado?: boolean;
}

/** Troca {campo} pelo valor; o que não for um campo conhecido volta marcado como errado. */
export function montarPrevia(modelo: string, valores: Record<string, string>): Trecho[] {
  return modelo
    .split(/(\{[^{}\n]*\})/)
    .filter(Boolean)
    .map((parte) => {
      const campo = /^\{([^{}]*)\}$/.exec(parte)?.[1];
      if (campo === undefined) return { texto: parte };
      return campo in valores ? { texto: valores[campo] } : { texto: parte, errado: true };
    });
}

export function camposErrados(modelo: string, campos: string[]): string[] {
  const validos = Object.fromEntries(campos.map((c) => [c, ""]));
  return montarPrevia(modelo, validos)
    .filter((t) => t.errado)
    .map((t) => t.texto);
}
