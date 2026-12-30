/**
 * Padrão único dos cadastros do Administrativo (ADMIN-01): cada cadastro é só uma definição
 * (campos, validação e resumo). A tela e a API são as mesmas para todos.
 */
import type { Acao } from "@/lib/permissoes";

export type ValorCampo = string | number | boolean | string[] | null;
export type ItemCadastro = { id: string; ativo?: boolean } & Record<string, unknown>;

export interface CampoCadastro {
  nome: string;
  rotulo: string;
  tipo: "texto" | "numero" | "data" | "email" | "area" | "selecao" | "varios";
  opcional?: boolean;
  /** Opções fixas. Listas que vêm do banco chegam pela página, em `opcoes`. */
  opcoes?: { valor: string; rotulo: string }[];
}

export interface Cadastro {
  titulo: string;
  descricao: string;
  singular: string;
  permissao: Acao;
  campos: CampoCadastro[];
  nomeDo: (item: ItemCadastro) => string;
  resumo: (item: ItemCadastro) => string;
  /** Devolve a mensagem de erro, ou nada quando está tudo certo. */
  validar?: (item: ItemCadastro) => string | undefined;
  aviso?: string;
}

export const moeda = (v: unknown) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const positivo = (v: unknown) => Number(v) > 0;

export const CADASTROS = {} satisfies Record<string, Cadastro> as Record<string, Cadastro>;
