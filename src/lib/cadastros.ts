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
  /** true: quem não tem a permissão nem vê a lista. */
  restrito?: boolean;
  /** true: tem "Remover" além de "Desativar". */
  removivel?: boolean;
  /** Valores de um item recém-criado. */
  padrao?: Record<string, unknown>;
}

export const moeda = (v: unknown) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const positivo = (v: unknown) => Number(v) > 0;

export const CADASTROS = {
  feed: {
    titulo: "Feed (Notícias)",
    descricao: "Publicações do Início e do app do aluno.",
    singular: "publicação",
    permissao: "configurar_modalidades",
    padrao: { autorId: "usr-rafael" },
    removivel: true,
    campos: [
      {
        nome: "tipo",
        rotulo: "Tipo",
        tipo: "selecao",
        opcoes: [
          { valor: "noticia", rotulo: "Notícia" },
          { valor: "aviso", rotulo: "Aviso" },
          { valor: "evento", rotulo: "Evento" },
          { valor: "feriado", rotulo: "Feriado" },
          { valor: "itinerancia", rotulo: "Itinerância" },
        ],
      },
      { nome: "titulo", rotulo: "Título", tipo: "texto" },
      { nome: "texto", rotulo: "Texto", tipo: "area" },
      { nome: "data", rotulo: "Data", tipo: "data" },
      { nome: "publicarEm", rotulo: "Agendar publicação para", tipo: "data", opcional: true },
    ],
    nomeDo: (i) => String(i.titulo),
    resumo: (i) => {
      const br = (d: unknown) => String(d).split("-").reverse().join("/");
      return `${i.tipo} · ${br(i.data)}${i.publicarEm ? ` · agendada para ${br(i.publicarEm)}` : ""}`;
    },
  },

  metas: {
    titulo: "Metas",
    descricao: "Os números combinados para cada mês. O progresso aparece no Início.",
    singular: "meta",
    permissao: "configurar_modalidades",
    campos: [
      { nome: "mes", rotulo: "Mês (AAAA-MM)", tipo: "texto" },
      { nome: "matriculas", rotulo: "Matrículas novas", tipo: "numero" },
      { nome: "receita", rotulo: "Receita (R$)", tipo: "numero" },
      { nome: "ativos", rotulo: "Alunos ativos", tipo: "numero" },
    ],
    nomeDo: (i) => String(i.mes),
    resumo: (i) => `${i.matriculas} matrículas novas · ${moeda(i.receita)} · ${i.ativos} alunos ativos`,
    validar: (i) => {
      if (!/^\\d{4}-(0[1-9]|1[0-2])$/.test(String(i.mes))) return "Escreva o mês como 2026-10.";
      return positivo(i.matriculas) && positivo(i.receita) && positivo(i.ativos) ? undefined : "As metas precisam ser maiores que zero.";
    },
  },

  cupons: {
    titulo: "Cupom de desconto",
    descricao: "Descontos com regra, sem ajuste manual no valor.",
    singular: "cupom",
    permissao: "configurar_modalidades",
    padrao: { usos: 0, planoIds: [] },
    campos: [
      { nome: "codigo", rotulo: "Código", tipo: "texto" },
      {
        nome: "tipo",
        rotulo: "Tipo",
        tipo: "selecao",
        opcoes: [
          { valor: "percentual", rotulo: "Percentual (%)" },
          { valor: "fixo", rotulo: "Valor fixo (R$)" },
        ],
      },
      { nome: "valor", rotulo: "Desconto", tipo: "numero" },
      { nome: "validade", rotulo: "Validade", tipo: "data" },
      { nome: "limite", rotulo: "Limite de usos", tipo: "numero" },
      { nome: "planoIds", rotulo: "Planos em que vale (nenhum = todos)", tipo: "varios", opcional: true },
    ],
    nomeDo: (i) => String(i.codigo),
    resumo: (i) =>
      `${i.tipo === "percentual" ? `${i.valor}%` : moeda(i.valor)} · vale até ${String(i.validade).split("-").reverse().join("/")} · usado ${i.usos} de ${i.limite}`,
    validar: (i) => {
      if (!positivo(i.valor) || !positivo(i.limite)) return "Desconto e limite precisam ser maiores que zero.";
      return i.tipo === "percentual" && Number(i.valor) > 100 ? "O percentual vai até 100." : undefined;
    },
  },

  servicos: {
    titulo: "Serviços",
    descricao: "Aula particular e cursos vendidos à parte.",
    singular: "serviço",
    permissao: "configurar_modalidades",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto" },
      {
        nome: "tipo",
        rotulo: "Tipo",
        tipo: "selecao",
        opcoes: ["Aula particular", "Curso intensivo", "Curso terapêutico"].map((v) => ({ valor: v, rotulo: v })),
      },
      { nome: "valor", rotulo: "Valor (R$)", tipo: "numero" },
      { nome: "duracaoMinutos", rotulo: "Duração (minutos)", tipo: "numero" },
    ],
    nomeDo: (i) => String(i.nome),
    resumo: (i) => `${i.tipo} · ${moeda(i.valor)} · ${i.duracaoMinutos} min`,
    validar: (i) => (positivo(i.valor) && positivo(i.duracaoMinutos) ? undefined : "Valor e duração precisam ser maiores que zero."),
  },

  usuarios: {
    titulo: "Usuários",
    descricao: "A equipe da escola e o perfil de cada um. O envio do convite por e-mail entra depois.",
    singular: "usuário",
    permissao: "gerenciar_usuarios",
    restrito: true,
    padrao: { convite: true },
    aviso: "Desativar não apaga o histórico do usuário.",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto" },
      { nome: "email", rotulo: "E-mail", tipo: "email" },
      {
        nome: "perfil",
        rotulo: "Perfil",
        tipo: "selecao",
        opcoes: [
          { valor: "dono", rotulo: "Dono" },
          { valor: "gestor", rotulo: "Gestor" },
          { valor: "instrutor", rotulo: "Instrutor" },
          { valor: "recepcao", rotulo: "Recepção" },
        ],
      },
      { nome: "instrutorId", rotulo: "É o instrutor", tipo: "selecao", opcional: true },
    ],
    nomeDo: (i) => String(i.nome),
    resumo: (i) => `${i.email} · ${{ dono: "Dono", gestor: "Gestor", instrutor: "Instrutor", recepcao: "Recepção" }[String(i.perfil)]} · ${i.convite ? "Convite enviado" : "Ativo"}`,
    validar: (i) => (/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(String(i.email).trim()) ? undefined : "E-mail inválido."),
  },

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
