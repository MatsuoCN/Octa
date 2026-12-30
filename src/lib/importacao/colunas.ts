/** Ligação das colunas da planilha aos campos do Octa (CONFIG-04). Funções puras. */
import { semAcento } from "./leitura.ts";

export const CAMPOS_OCTA = {
  nome: "Nome do aluno",
  cpf: "CPF",
  telefone: "Celular",
  email: "E-mail",
  nascimento: "Data de nascimento",
  endereco: "Endereço",
  cadastro: "Aluno desde",
  situacao: "Situação",
  plano: "Plano",
  valorPlano: "Valor do plano",
  inicio: "Início do contrato",
  fim: "Fim do contrato",
  diaVencimento: "Dia de vencimento",
  modalidade: "Modalidade",
  graduacao: "Graduação",
  descricao: "Descrição da parcela",
  vencimento: "Vencimento da parcela",
  valor: "Valor da parcela",
  pagaEm: "Pago em",
} as const;

export type CampoOcta = keyof typeof CAMPOS_OCTA;
export type Confianca = "alta" | "media" | "baixa";
/** Coluna (sem acento) -> campo. "" = ignorar. */
export type Mapeamento = Record<string, CampoOcta | "">;

const CONHECIDOS: Record<string, CampoOcta> = {
  nome: "nome",
  cliente: "nome",
  cpf: "cpf",
  celular: "telefone",
  telefone: "telefone",
  "e-mail": "email",
  email: "email",
  "data nascimento": "nascimento",
  endereco: "endereco",
  "data cadastro": "cadastro",
  situacao: "situacao",
  contrato: "plano",
  "inicio contrato": "inicio",
  "fim contrato": "fim",
  "dia vencimento": "diaVencimento",
  modalidade: "modalidade",
  graduacao: "graduacao",
  descricao: "descricao",
  vencimento: "vencimento",
  "pago em": "pagaEm",
};

export function sugerir(coluna: string, ehContasAReceber: boolean, ehContrato: boolean): { campo: CampoOcta | ""; confianca: Confianca } {
  const nome = semAcento(coluna);
  if (nome === "valor") return { campo: ehContrato ? "valorPlano" : ehContasAReceber ? "valor" : "", confianca: "alta" };
  if (CONHECIDOS[nome]) return { campo: CONHECIDOS[nome], confianca: "alta" };
  const parecido = Object.keys(CONHECIDOS).find((k) => k.length > 3 && nome.includes(k));
  return parecido ? { campo: CONHECIDOS[parecido], confianca: "media" } : { campo: "", confianca: "baixa" };
}
