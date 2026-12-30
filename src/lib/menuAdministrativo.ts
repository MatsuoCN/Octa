/** Itens do Administrativo: usados pelos cards da página e pelo submenu da sidebar. */
import type { Acao } from "@/lib/permissoes";

export interface ItemAdministrativo {
  href: string;
  titulo: string;
  descricao: string;
  permissao?: Acao;
}

export const ITENS_ADMINISTRATIVO: ItemAdministrativo[] = [
  {
    href: "/administrativo/modalidades",
    titulo: "Modalidades",
    descricao: "As 8 modalidades, quais a escola oferece e os níveis de graduação de cada uma.",
  },
  { href: "/administrativo/planos", titulo: "Contratos: planos", descricao: "Mensalidades, quantas modalidades cada uma permite e vigência." },
  { href: "/administrativo/salas", titulo: "Local", descricao: "Salas e tatames da escola." },
  { href: "/administrativo/motivos", titulo: "Motivos de encerramento", descricao: "Por que os alunos saem." },
  { href: "/administrativo/pagamentos", titulo: "Métodos de pagamento", descricao: "PIX, cartão recorrente, dinheiro e maquininha." },
  { href: "/administrativo/modelo-contrato", titulo: "Contratos: modelo do contrato", descricao: "Texto do contrato mensal e anual, com campos variáveis." },
  { href: "/administrativo/templates", titulo: "Templates de mensagem", descricao: "Cobrança, boas-vindas, lembrete de aula e aniversário." },
  { href: "/administrativo/usuarios", titulo: "Usuários", descricao: "Equipe da escola e perfis.", permissao: "gerenciar_usuarios" },
  { href: "/administrativo/permissoes", titulo: "Perfil de acesso", descricao: "O que cada perfil pode fazer.", permissao: "gerenciar_usuarios" },
  { href: "/administrativo/servicos", titulo: "Serviços", descricao: "Aula particular, curso intensivo e terapêutico." },
  { href: "/administrativo/cupons", titulo: "Cupom de desconto", descricao: "Códigos, validade e limite de uso." },
  { href: "/administrativo/metas", titulo: "Metas", descricao: "Matrículas, receita e alunos ativos do mês." },
  { href: "/administrativo/feed", titulo: "Feed (Notícias)", descricao: "Publicar, agendar e remover publicações." },
];
