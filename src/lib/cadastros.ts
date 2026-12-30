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

export const CADASTROS = {
  motivos: {
    titulo: "Motivos de encerramento",
    descricao: "Lista fechada de motivos, para saber por que os alunos saem.",
    singular: "motivo",
    permissao: "configurar_modalidades",
    aviso: "Motivo nunca é excluído, só desativado: os encerramentos antigos continuam com ele.",
    campos: [{ nome: "nome", rotulo: "Motivo", tipo: "texto" }],
    nomeDo: (i) => String(i.nome),
    resumo: () => "Aparece ao encerrar a matrícula",
  },

  salas: {
    titulo: "Local: salas e tatames",
    descricao: "Espaços onde as turmas acontecem.",
    singular: "sala",
    permissao: "configurar_modalidades",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto" },
      { nome: "capacidade", rotulo: "Capacidade", tipo: "numero" },
    ],
    nomeDo: (i) => String(i.nome),
    resumo: (i) => `${i.capacidade} pessoas`,
    validar: (i) => (positivo(i.capacidade) ? undefined : "A capacidade precisa ser maior que zero."),
  },

  planos: {
    titulo: "Planos",
    descricao: "Mensalidades usadas na matrícula e na troca de plano.",
    singular: "plano",
    permissao: "configurar_modalidades",
    aviso: "Mudar o preço de um plano não muda o valor dos contratos que já existem.",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto" },
      { nome: "valorMensal", rotulo: "Valor mensal (R$)", tipo: "numero" },
      { nome: "quantidadeModalidades", rotulo: "Modalidades permitidas (8 = livre)", tipo: "numero" },
      { nome: "aulasPorSemana", rotulo: "Aulas por semana (vazio = livre)", tipo: "numero", opcional: true },
      {
        nome: "vigencia",
        rotulo: "Vigência",
        tipo: "selecao",
        opcoes: [
          { valor: "mensal", rotulo: "Mensal" },
          { valor: "semestral", rotulo: "Semestral" },
          { valor: "anual", rotulo: "Anual" },
        ],
      },
    ],
    nomeDo: (i) => String(i.nome),
    resumo: (i) =>
      `${moeda(i.valorMensal)}/mês · ${Number(i.quantidadeModalidades) >= 8 ? "todas as modalidades" : `${i.quantidadeModalidades} modalidade(s)`} · ${i.aulasPorSemana ? `${i.aulasPorSemana}x por semana` : "aulas livres"} · ${i.vigencia}`,
    validar: (i) => {
      if (!positivo(i.valorMensal)) return "O valor precisa ser maior que zero.";
      const n = Number(i.quantidadeModalidades);
      return Number.isInteger(n) && n >= 1 && n <= 8 ? undefined : "Modalidades: de 1 a 8.";
    },
  },
} satisfies Record<string, Cadastro> as Record<string, Cadastro>;
