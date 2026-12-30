/**
 * Perfis de acesso (BASE-06): o que cada perfil pode ver e fazer.
 * Toda checagem de permissão passa por `pode()`, no menu, nas telas, nos botões e nas ações do servidor.
 * Para dar ou tirar uma permissão, mude só a matriz abaixo.
 */
import type { PerfilAcesso } from "@/types";

export const ACOES = [
  // Telas
  "ver_inicio",
  "ver_alunos",
  "ver_turmas",
  "ver_financeiro",
  "ver_administrativo",
  "ver_configuracoes",
  // Alunos
  "cadastrar_aluno",
  "editar_aluno",
  "registrar_graduacao",
  "trocar_plano",
  // Turmas
  "cadastrar_turma",
  "fazer_chamada",
  // Financeiro
  "lancar_pagamento",
  "cobrar_aluno",
  "fechar_caixa",
  "reabrir_caixa",
  // Administrativo
  "configurar_modalidades",
  "gerenciar_usuarios",
  "importar_dados",
  "desfazer_importacao",
] as const;

export type Acao = (typeof ACOES)[number];

const TUDO = new Set<Acao>(ACOES);
const tudoMenos = (...excecoes: Acao[]) => new Set<Acao>(ACOES.filter((a) => !excecoes.includes(a)));

const MATRIZ: Record<PerfilAcesso, Set<Acao>> = {
  dono: new Set(TUDO),
  gestor: tudoMenos("reabrir_caixa", "desfazer_importacao", "gerenciar_usuarios"),
  // Telas simples: dar aula, fazer chamada e graduar.
  instrutor: new Set<Acao>(["ver_inicio", "ver_alunos", "ver_turmas", "fazer_chamada", "registrar_graduacao"]),
  // Balcão: cadastro de alunos e caixa do dia. Sem Administrativo (onde ficam os Usuários) nem Configurações.
  recepcao: new Set<Acao>([
    "ver_inicio",
    "ver_alunos",
    "ver_turmas",
    "ver_financeiro",
    "cadastrar_aluno",
    "editar_aluno",
    "trocar_plano",
    "lancar_pagamento",
    "cobrar_aluno",
    "fechar_caixa",
  ]),
};

/** O perfil pode fazer esta ação? Ex.: pode("recepcao", "fechar_caixa") */
export function pode(perfil: PerfilAcesso, acao: Acao): boolean {
  return MATRIZ[perfil]?.has(acao) ?? false;
}

/* ======================================================================
 * Telas
 * ==================================================================== */

/** Ação exigida para ver cada seção do menu, pelo começo do endereço. */
export const ACAO_DA_TELA: Record<string, Acao> = {
  "/": "ver_inicio",
  "/alunos": "ver_alunos",
  "/turmas": "ver_turmas",
  "/financeiro": "ver_financeiro",
  "/administrativo": "ver_administrativo",
  "/configuracoes": "ver_configuracoes",
};

/** O perfil pode abrir esta seção? Endereço fora da lista fica liberado. */
export function podeVerTela(perfil: PerfilAcesso, href: string): boolean {
  const acao = ACAO_DA_TELA[href];
  return acao === undefined || pode(perfil, acao);
}

/** Liga ou desliga uma permissão (ADMIN-09). O Dono sempre pode tudo. */
export function definirPermissao(perfil: PerfilAcesso, acao: Acao, permitido: boolean): void {
  if (perfil === "dono") return;
  if (permitido) MATRIZ[perfil].add(acao);
  else MATRIZ[perfil].delete(acao);
}

export const ROTULOS_ACAO: Record<Acao, string> = {
  ver_inicio: "Ver o Início",
  ver_alunos: "Ver alunos",
  ver_turmas: "Ver turmas",
  ver_financeiro: "Ver o financeiro",
  ver_administrativo: "Ver o Administrativo",
  ver_configuracoes: "Ver Configurações",
  cadastrar_aluno: "Cadastrar aluno",
  editar_aluno: "Editar aluno e matricular",
  registrar_graduacao: "Registrar graduação",
  trocar_plano: "Trocar plano",
  cadastrar_turma: "Cadastrar turma",
  fazer_chamada: "Fazer chamada",
  lancar_pagamento: "Lançar pagamento",
  cobrar_aluno: "Cobrar aluno",
  fechar_caixa: "Fechar caixa",
  reabrir_caixa: "Reabrir caixa",
  configurar_modalidades: "Mexer no Administrativo",
  gerenciar_usuarios: "Gerenciar usuários",
  importar_dados: "Importar dados",
  desfazer_importacao: "Desfazer importação",
};
