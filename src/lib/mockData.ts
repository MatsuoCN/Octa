/**
 * Dados mockados do Octa.
 *
 * Tudo aqui é fictício. Serve para desenvolver as telas enquanto o backend não existe.
 * O formato de cada objeto segue os tipos em `@/types`, que é o mesmo contrato esperado do backend.
 *
 * Não importe este arquivo direto nas telas: use as funções de `@/lib/api`,
 * que decidem entre mock e backend.
 */
import type {
  Aluno,
  AulasPorInstrutor,
  Caixa,
  EnderecoPorCep,
  Contrato,
  Escola,
  EtapaFunil,
  IndicadoresInicio,
  Instrutor,
  Itinerancia,
  Lead,
  Modalidade,
  NivelGraduacao,
  Parcela,
  Plano,
  PublicacaoFeed,
  RegistroChamada,
  Sala,
  Turma,
  Usuario,
  Contato,
  TemplateMensagem,
  Pagamento,
  FechamentoCaixa,
  ItemDoAluno,
  FormaPagamento,
  LoteImportacao,
} from "@/types";
import type { Cupom } from "@/lib/cupons";

/** Data de referência dos mocks. Mantém os dados coerentes entre si (vencimentos, atrasos). */
export const DATA_REFERENCIA = "2026-10-08";

/* ---------- Organização ---------- */

export const escolas: Escola[] = [
  { id: "esc-montese", nome: "Pa-Kua Montese", cidade: "Fortaleza", uf: "CE", federacaoId: "fed-br" },
  { id: "esc-meireles", nome: "Pa-Kua Meireles", cidade: "Fortaleza", uf: "CE", federacaoId: "fed-br" },
  { id: "esc-aldeota", nome: "Pa-Kua Aldeota", cidade: "Fortaleza", uf: "CE", federacaoId: "fed-br" },
  { id: "esc-fatima", nome: "Pa-Kua Fátima", cidade: "Fortaleza", uf: "CE", federacaoId: "fed-br" },
  { id: "esc-nova-parnamirim", nome: "Pa-Kua Nova Parnamirim", cidade: "Parnamirim", uf: "RN", federacaoId: "fed-br" },
  { id: "esc-jacarey", nome: "Pa-Kua Jacarey", cidade: "Fortaleza", uf: "CE", federacaoId: "fed-br" },
  { id: "esc-joao-pessoa", nome: "Pa-Kua João Pessoa", cidade: "João Pessoa", uf: "PB", federacaoId: "fed-br" },
];

export const ESCOLA_PADRAO = "esc-montese";
export let escolaAtualId: string = ESCOLA_PADRAO;
/** Só o api.ts chama, logo antes de ler o mock (BASE-07). */
export function usarEscola(id: string) {
  escolaAtualId = escolas.some((e) => e.id === id) ? id : ESCOLA_PADRAO;
}

export const usuarios: Usuario[] = [
  { id: "usr-rafael", escolaIds: ["esc-montese", "esc-meireles"], nome: "Rafael Lima", email: "rafael@pakua-montese.com.br", perfil: "dono", escolaId: "esc-montese" },
  { id: "usr-julia", nome: "Júlia Prado", email: "julia@pakua-montese.com.br", perfil: "instrutor", escolaId: "esc-montese" },
  { id: "usr-gestor", nome: "Marcos Vidal", email: "marcos@pakua-montese.com.br", perfil: "gestor", escolaId: "esc-montese" },
  { id: "usr-recepcao", nome: "Lívia Torres", email: "recepcao@pakua-montese.com.br", perfil: "recepcao", escolaId: "esc-montese" },
];

export const usuarioAtualId = "usr-rafael";

/* ---------- Oferta ---------- */

/** Graduações do Pa-Kua, iguais em todas as modalidades por padrão (cada uma pode mudar em Administrativo › Modalidades). */
export const NIVEIS_PAKUA = [
  "Branca",
  "Amarela",
  "Laranja",
  "Verde",
  "Cinza",
  "Azul",
  "Vermelha",
  "Preta I grau",
  "Preta II grau",
  "Preta III grau",
];

/** Uma cópia por modalidade, para editar os níveis de uma sem mexer nas outras. */
function niveisPaKua(): NivelGraduacao[] {
  return NIVEIS_PAKUA.map((nome, i) => ({ ordem: i + 1, nome }));
}

export const modalidades: Modalidade[] = [
  { id: "mod-arte-marcial", nome: "Arte Marcial", cor: "#A51F24", usaGraduacao: true, niveis: niveisPaKua() },
  { id: "mod-arqueria", nome: "Arqueria", cor: "#B9832F", usaGraduacao: true, niveis: niveisPaKua() },
  { id: "mod-acrobacia", nome: "Acrobacia", cor: "#C2571A", usaGraduacao: true, niveis: niveisPaKua() },
  { id: "mod-armas-de-corte", nome: "Armas de Corte", cor: "#4A4442", usaGraduacao: true, niveis: niveisPaKua() },
  { id: "mod-tai-chi", nome: "Tai Chi", cor: "#2E6B4B", usaGraduacao: true, niveis: niveisPaKua() },
  { id: "mod-sintonia", nome: "Sintonia", cor: "#6B4FA0", usaGraduacao: true, niveis: niveisPaKua() },
  { id: "mod-ritmo", nome: "Pa-Kua Ritmo", cor: "#C23A73", usaGraduacao: true, niveis: niveisPaKua() },
  { id: "mod-chi", nome: "Pa-Kua Chi", cor: "#2F6A8F", usaGraduacao: true, niveis: niveisPaKua() },
];

export const planos: Plano[] = [
  { id: "pln-1mod", nome: "1 modalidade · 2x por semana", valorMensal: 220, quantidadeModalidades: 1, aulasPorSemana: 2, vigencia: "mensal", ativo: true },
  { id: "pln-2mod", nome: "2 modalidades · 4x por semana", valorMensal: 320, quantidadeModalidades: 2, aulasPorSemana: 4, vigencia: "mensal", ativo: true },
  { id: "pln-livre", nome: "Livre · todas as modalidades", valorMensal: 420, quantidadeModalidades: 8, aulasPorSemana: null, vigencia: "mensal", ativo: true },
  { id: "pln-anual-1mod", nome: "Anual · 1 modalidade (12x)", valorMensal: 198, quantidadeModalidades: 1, aulasPorSemana: 2, vigencia: "anual", ativo: true },
  { id: "pln-anual-2mod", nome: "Anual · 2 modalidades (12x)", valorMensal: 288, quantidadeModalidades: 2, aulasPorSemana: 4, vigencia: "anual", ativo: true },
];

export const instrutores: Instrutor[] = [
  { id: "ins-rafael", nome: "Rafael Lima", titulo: "Instrutor", modalidadeIds: ["mod-arte-marcial", "mod-armas-de-corte"] },
  { id: "ins-julia", nome: "Júlia Prado", titulo: "Instrutor", modalidadeIds: ["mod-acrobacia", "mod-sintonia", "mod-ritmo"] },
  { id: "ins-henrique", nome: "Henrique Sales", titulo: "Mestre", modalidadeIds: ["mod-tai-chi", "mod-chi", "mod-armas-de-corte"] },
  { id: "ins-caio", nome: "Caio Nogueira", titulo: "Instrutor", modalidadeIds: ["mod-arqueria"] },
];

export const turmas: Turma[] = [
  { id: "tur-01", modalidadeId: "mod-arte-marcial", diaSemana: 0, horario: "07:00", duracaoMinutos: 60, capacidade: 20, ocupacao: 14, instrutorId: "ins-rafael", sala: "Tatame 1" },
  { id: "tur-02", modalidadeId: "mod-tai-chi", diaSemana: 0, horario: "08:30", duracaoMinutos: 60, capacidade: 16, ocupacao: 11, instrutorId: "ins-henrique", sala: "Sala 2" },
  { id: "tur-03", modalidadeId: "mod-acrobacia", diaSemana: 0, horario: "18:00", duracaoMinutos: 60, capacidade: 14, ocupacao: 14, instrutorId: "ins-julia", sala: "Tatame 1" },
  { id: "tur-04", modalidadeId: "mod-arte-marcial", diaSemana: 0, horario: "19:00", duracaoMinutos: 60, capacidade: 24, ocupacao: 21, instrutorId: "ins-rafael", sala: "Tatame 1" },
  { id: "tur-05", modalidadeId: "mod-sintonia", diaSemana: 1, horario: "07:00", duracaoMinutos: 60, capacidade: 16, ocupacao: 8, instrutorId: "ins-julia", sala: "Sala 2" },
  { id: "tur-06", modalidadeId: "mod-arqueria", diaSemana: 1, horario: "18:00", duracaoMinutos: 60, capacidade: 10, ocupacao: 9, instrutorId: "ins-caio", sala: "Pátio" },
  { id: "tur-07", modalidadeId: "mod-armas-de-corte", diaSemana: 1, horario: "19:00", duracaoMinutos: 60, capacidade: 16, ocupacao: 12, instrutorId: "ins-rafael", sala: "Tatame 1" },
  { id: "tur-08", modalidadeId: "mod-ritmo", diaSemana: 1, horario: "20:00", duracaoMinutos: 60, capacidade: 18, ocupacao: 10, instrutorId: "ins-julia", sala: "Sala 2" },
  { id: "tur-09", modalidadeId: "mod-arte-marcial", diaSemana: 2, horario: "07:00", duracaoMinutos: 60, capacidade: 20, ocupacao: 13, instrutorId: "ins-rafael", sala: "Tatame 1" },
  { id: "tur-10", modalidadeId: "mod-tai-chi", diaSemana: 2, horario: "08:30", duracaoMinutos: 60, capacidade: 16, ocupacao: 12, instrutorId: "ins-henrique", sala: "Sala 2" },
  { id: "tur-11", modalidadeId: "mod-acrobacia", diaSemana: 2, horario: "18:00", duracaoMinutos: 60, capacidade: 14, ocupacao: 12, instrutorId: "ins-julia", sala: "Tatame 1" },
  { id: "tur-12", modalidadeId: "mod-arte-marcial", diaSemana: 2, horario: "19:00", duracaoMinutos: 60, capacidade: 24, ocupacao: 22, instrutorId: "ins-rafael", sala: "Tatame 1" },
  { id: "tur-13", modalidadeId: "mod-chi", diaSemana: 3, horario: "08:30", duracaoMinutos: 60, capacidade: 12, ocupacao: 7, instrutorId: "ins-henrique", sala: "Sala 2" },
  { id: "tur-14", modalidadeId: "mod-arqueria", diaSemana: 3, horario: "18:00", duracaoMinutos: 60, capacidade: 10, ocupacao: 10, instrutorId: "ins-caio", sala: "Pátio" },
  { id: "tur-15", modalidadeId: "mod-arte-marcial", diaSemana: 3, horario: "19:00", duracaoMinutos: 60, capacidade: 24, ocupacao: 19, instrutorId: "ins-rafael", sala: "Tatame 1" },
  { id: "tur-16", modalidadeId: "mod-sintonia", diaSemana: 3, horario: "20:00", duracaoMinutos: 60, capacidade: 16, ocupacao: 9, instrutorId: "ins-julia", sala: "Sala 2" },
  { id: "tur-17", modalidadeId: "mod-tai-chi", diaSemana: 4, horario: "08:30", duracaoMinutos: 60, capacidade: 16, ocupacao: 10, instrutorId: "ins-henrique", sala: "Sala 2" },
  { id: "tur-18", modalidadeId: "mod-ritmo", diaSemana: 4, horario: "18:00", duracaoMinutos: 60, capacidade: 18, ocupacao: 15, instrutorId: "ins-julia", sala: "Sala 2" },
  { id: "tur-19", modalidadeId: "mod-armas-de-corte", diaSemana: 4, horario: "19:00", duracaoMinutos: 60, capacidade: 16, ocupacao: 13, instrutorId: "ins-rafael", sala: "Tatame 1" },
  { id: "tur-20", modalidadeId: "mod-arte-marcial", diaSemana: 5, horario: "09:00", duracaoMinutos: 90, capacidade: 30, ocupacao: 26, instrutorId: "ins-rafael", sala: "Tatame 1" },
  { id: "tur-21", modalidadeId: "mod-acrobacia", diaSemana: 5, horario: "10:30", duracaoMinutos: 60, capacidade: 14, ocupacao: 9, instrutorId: "ins-julia", sala: "Tatame 1" },
];

/* ---------- CEPs ---------- */

/** CEPs de exemplo para a busca de endereço do cadastro completo (ALUNOS-04). */
export const ceps: EnderecoPorCep[] = [
  { cep: "60415000", logradouro: "Avenida Gomes de Matos", bairro: "Montese", cidade: "Fortaleza", uf: "CE" },
  { cep: "60420000", logradouro: "Rua Professor Costa Mendes", bairro: "Bom Futuro", cidade: "Fortaleza", uf: "CE" },
  { cep: "60160230", logradouro: "Avenida Desembargador Moreira", bairro: "Aldeota", cidade: "Fortaleza", uf: "CE" },
  { cep: "60811340", logradouro: "Rua Doutor Valmir Pontes", bairro: "Edson Queiroz", cidade: "Fortaleza", uf: "CE" },
  { cep: "61600000", logradouro: "", bairro: "", cidade: "Caucaia", uf: "CE" },
];

/* ---------- Salas ---------- */

export const salas: Sala[] = [
  { id: "sal-1", nome: "Pátio", capacidade: 30, ativo: true },
  { id: "sal-2", nome: "Sala 2", capacidade: 20, ativo: true },
  { id: "sal-3", nome: "Tatame 1", capacidade: 20, ativo: true },
];

/* ---------- Chamadas ---------- */

/**
 * Chamadas salvas. Começa vazio: a api.ts cria chamadas de exemplo para as aulas
 * da manhã na primeira vez que uma data é consultada (ver getChamadasDoDia), e a
 * tela de chamada (TURMAS-05) acrescenta aqui enquanto o servidor estiver rodando.
 */
export const chamadas: RegistroChamada[] = [];

/* ---------- Alunos ---------- */

export const alunos: Aluno[] = [
  {
    id: "alu-01", documentos: ["atestado-medico.pdf"], nome: "Alice Moraes Ribeiro", dataNascimento: "1998-02-14", genero: "Feminino", cpf: "***.100.300-**",
    telefone: "(85) 90000-0101", email: "alice.ribeiro@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2023-03-25",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-arte-marcial", "mod-armas-de-corte"], turmaIds: ["tur-15", "tur-07"],
    contratoAtivoId: "ctr-01", valorEmAtraso: 0, creditos: 40,
    // Histórico com mais de um nível, para a linha do tempo da aba Graduações (ALUNOS-13).
    graduacoes: [
      { modalidadeId: "mod-arte-marcial", nivel: 1, data: "2023-12-09", avaliadorId: "ins-rafael" },
      { modalidadeId: "mod-arte-marcial", nivel: 2, data: "2024-06-15", avaliadorId: "ins-rafael" },
      { modalidadeId: "mod-arte-marcial", nivel: 3, data: "2025-06-14", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-arte-marcial", nivel: 4, data: "2026-06-14", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-armas-de-corte", nivel: 1, data: "2025-12-10", avaliadorId: null },
    ],
    observacoes: "Prefere contato por WhatsApp à noite. Interesse em Arqueria a partir de 2027.",
    // Cadastro completo já preenchido, para a janela "Cadastro" abrir com dados (ALUNOS-04).
    endereco: { cep: "60415000", logradouro: "Avenida Gomes de Matos", numero: "1520", complemento: "Apto 302", bairro: "Montese", cidade: "Fortaleza", uf: "CE" },
    contatoEmergencia: { nome: "Helena Ribeiro", telefone: "(85) 90000-0102", parentesco: "Mãe" },
    termosAceitosEm: "2024-03-02",
  },
  {
    id: "alu-02", nome: "Breno Augusto Calado", dataNascimento: "1992-07-03", genero: "Masculino", cpf: "***.108.311-**",
    telefone: "(85) 90000-0103", email: "breno.calado@exemplo.com", status: "atraso", verificado: true, alunoDesde: "2024-08-05",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-arte-marcial"], turmaIds: ["tur-15"],
    contratoAtivoId: "ctr-02", valorEmAtraso: 440, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-arte-marcial", nivel: 2, data: "2025-12-10", avaliadorId: "ins-rafael" }],
    observacoes: "",
  },
  {
    id: "alu-03", nome: "Carla Mendonça", dataNascimento: "1985-04-22", genero: "Feminino", cpf: "***.118.322-**",
    telefone: "(85) 90000-0104", email: "carla.mendonca@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2022-01-10",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-tai-chi", "mod-sintonia"], turmaIds: ["tur-02", "tur-05"],
    contratoAtivoId: "ctr-03", valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-tai-chi", nivel: 5, data: "2026-06-14", avaliadorId: "ins-henrique" }],
    observacoes: "",
  },
  {
    id: "alu-04", nome: "Dante Valença", dataNascimento: "2014-05-30", genero: "Masculino", cpf: "Resp.: ***.130.333-**",
    telefone: "(85) 90000-0105", email: null, status: "em_dia", verificado: false, alunoDesde: "2025-02-15",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-acrobacia", "mod-arte-marcial"], turmaIds: ["tur-03", "tur-20"],
    contratoAtivoId: "ctr-04", valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-acrobacia", nivel: 1, data: "2025-12-10", avaliadorId: "ins-julia" }],
    observacoes: "Menor de idade. Autorização de imagem assinada.",
    responsavel: { nome: "Sônia Valença", telefone: "(85) 90000-0105", parentesco: "Mãe" },
  },
  {
    id: "alu-05", nome: "Elisa Cavalcanti", dataNascimento: "2007-09-11", genero: "Feminino", cpf: null,
    telefone: "(85) 90000-0106", email: "elisa.cavalcanti@exemplo.com", status: "experimental", verificado: false, alunoDesde: "2026-10-06",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-arqueria"], turmaIds: ["tur-14"],
    contratoAtivoId: null, valorEmAtraso: 0, creditos: 0, graduacoes: [],
    observacoes: "Veio pelo Instagram. Aula experimental na quinta às 18:00.",
  },
  {
    id: "alu-06", nome: "Fernando Leitão", dataNascimento: "1989-01-17", genero: "Masculino", cpf: "***.144.344-**",
    telefone: "(85) 90000-0107", email: "fernando.leitao@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2021-06-20",
    escolaIds: ["esc-montese", "esc-meireles"], modalidadeIds: ["mod-arqueria", "mod-armas-de-corte"], turmaIds: ["tur-14", "tur-19"],
    contratoAtivoId: "ctr-06", valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-arqueria", nivel: 6, data: "2026-06-14", avaliadorId: "ins-caio" }],
    observacoes: "Também treina no Meireles aos sábados.",
  },
  {
    id: "alu-07", nome: "Giovana Paiva", dataNascimento: "2001-03-08", genero: "Feminino", cpf: "***.160.355-**",
    telefone: "(85) 90000-0108", email: "giovana.paiva@exemplo.com", status: "atraso", verificado: true, alunoDesde: "2025-04-01",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-ritmo"], turmaIds: ["tur-08"],
    contratoAtivoId: "ctr-07", valorEmAtraso: 220, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-ritmo", nivel: 1, data: "2025-12-10", avaliadorId: "ins-julia" }],
    observacoes: "",
  },
  {
    id: "alu-08", nome: "Hugo Tavares", dataNascimento: "2017-08-25", genero: "Masculino", cpf: "Resp.: ***.178.366-**",
    telefone: "(85) 90000-0109", email: null, status: "em_dia", verificado: true, alunoDesde: "2026-03-10",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-arte-marcial"], turmaIds: ["tur-20"],
    contratoAtivoId: "ctr-08", valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-arte-marcial", nivel: 1, data: "2026-06-14", avaliadorId: "ins-rafael" }],
    observacoes: "",
    responsavel: { nome: "Mário Tavares", telefone: "(85) 90000-0109" },
  },
  {
    id: "alu-09", nome: "Irene Bezerra", dataNascimento: "1974-11-02", genero: "Feminino", cpf: "***.198.377-**",
    telefone: "(85) 90000-0110", email: "irene.bezerra@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2020-09-05",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-tai-chi", "mod-chi"], turmaIds: ["tur-10", "tur-13"],
    contratoAtivoId: "ctr-09", valorEmAtraso: 0, creditos: 0,
    graduacoes: [
      { modalidadeId: "mod-tai-chi", nivel: 5, data: "2024-12-07", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-tai-chi", nivel: 6, data: "2025-06-14", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-tai-chi", nivel: 7, data: "2026-06-14", avaliadorId: "ins-henrique" },
    ],
    observacoes: "",
  },
  {
    id: "alu-10", nome: "Joel Pedrosa", dataNascimento: "2010-06-19", genero: "Masculino", cpf: "***.220.388-**",
    telefone: "(85) 90000-0111", email: "joel.pedrosa@exemplo.com", status: "trancado", verificado: true, alunoDesde: "2024-05-15",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-acrobacia"], turmaIds: [],
    contratoAtivoId: "ctr-10", valorEmAtraso: 0, creditos: 110,
    graduacoes: [{ modalidadeId: "mod-acrobacia", nivel: 2, data: "2025-06-14", avaliadorId: "ins-julia" }],
    observacoes: "Trancado até 30/11/2026 por lesão no punho.",
    responsavel: { nome: "Cíntia Pedrosa", telefone: "(85) 90000-0112" },
  },
  {
    id: "alu-11", nome: "Letícia Andrade", dataNascimento: "1996-12-01", genero: "Feminino", cpf: "***.244.399-**",
    telefone: "(85) 90000-0113", email: "leticia.andrade@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2025-11-20",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-sintonia"], turmaIds: ["tur-16"],
    contratoAtivoId: "ctr-11", valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-sintonia", nivel: 1, data: "2026-06-14", avaliadorId: "ins-julia" }],
    observacoes: "",
  },
  {
    id: "alu-12", nome: "Murilo Vasconcelos", dataNascimento: "1981-02-27", genero: "Masculino", cpf: "***.270.410-**",
    telefone: "(85) 90000-0114", email: "murilo.vasconcelos@exemplo.com", status: "atraso", verificado: true, alunoDesde: "2023-02-01",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-armas-de-corte", "mod-arte-marcial"], turmaIds: ["tur-07", "tur-15"],
    contratoAtivoId: "ctr-12", valorEmAtraso: 320, creditos: 0,
    graduacoes: [
      { modalidadeId: "mod-armas-de-corte", nivel: 1, data: "2023-12-09", avaliadorId: "ins-rafael" },
      { modalidadeId: "mod-armas-de-corte", nivel: 2, data: "2024-12-07", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-armas-de-corte", nivel: 3, data: "2025-12-10", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-arte-marcial", nivel: 1, data: "2024-06-15", avaliadorId: "ins-rafael" },
    ],
    observacoes: "",
  },
  {
    id: "alu-13", nome: "Nádia Carvalho", dataNascimento: "2003-07-15", genero: "Não declarado", cpf: null,
    telefone: "(85) 90000-0115", email: "nadia.carvalho@exemplo.com", status: "experimental", verificado: false, alunoDesde: "2026-10-07",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-acrobacia"], turmaIds: ["tur-21"],
    contratoAtivoId: null, valorEmAtraso: 0, creditos: 0, graduacoes: [],
    observacoes: "Aula experimental no sábado às 10:30.",
  },
  {
    id: "alu-14", nome: "Osvaldo Brandão", dataNascimento: "1968-03-12", genero: "Masculino", cpf: "***.298.421-**",
    telefone: "(85) 90000-0116", email: "osvaldo.brandao@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2022-07-25",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-chi"], turmaIds: ["tur-13"],
    contratoAtivoId: "ctr-14", valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-chi", nivel: 3, data: "2026-06-14", avaliadorId: "ins-henrique" }],
    observacoes: "",
  },
  {
    id: "alu-15", nome: "Priscila Rangel", dataNascimento: "1990-10-09", genero: "Feminino", cpf: "***.328.432-**",
    telefone: "(85) 90000-0117", email: "priscila.rangel@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2019-10-15",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-arte-marcial", "mod-arqueria"], turmaIds: ["tur-15", "tur-06"],
    contratoAtivoId: "ctr-15", valorEmAtraso: 0, creditos: 0,
    graduacoes: [
      { modalidadeId: "mod-arte-marcial", nivel: 6, data: "2024-06-15", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-arte-marcial", nivel: 7, data: "2025-06-14", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-arte-marcial", nivel: 8, data: "2026-06-14", avaliadorId: "ins-henrique" },
      { modalidadeId: "mod-arqueria", nivel: 2, data: "2025-12-10", avaliadorId: "ins-caio" },
    ],
    observacoes: "Auxilia nas aulas infantis de sábado.",
  },
  {
    id: "alu-16", nome: "Ronaldo Peixoto", dataNascimento: "1999-05-04", genero: "Masculino", cpf: "***.360.443-**",
    telefone: "(85) 90000-0118", email: "ronaldo.peixoto@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2026-01-10",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-ritmo", "mod-acrobacia"], turmaIds: ["tur-08", "tur-11"],
    contratoAtivoId: "ctr-16", valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-ritmo", nivel: 1, data: "2026-06-14", avaliadorId: "ins-julia" }],
    observacoes: "",
  },
  // Nome com acento para o teste da busca (ALUNOS-02): digitar "jose" encontra "José".
  {
    id: "alu-18", nome: "Josias Ramalho", dataNascimento: "1987-04-02", genero: "Masculino", cpf: "***.394.454-**",
    telefone: "(85) 90000-0119", email: "josias.ramalho@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2025-08-04",
    escolaIds: ["esc-montese"], modalidadeIds: ["mod-arte-marcial"], turmaIds: ["tur-04"],
    contratoAtivoId: "ctr-18", valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-arte-marcial", nivel: 2, data: "2026-06-14", avaliadorId: "ins-rafael" }],
    observacoes: "",
  },
  // Aluno só do Meireles: não aparece na lista do Montese. Serve para testar o aviso de
  // "já existe em outra escola" do cadastro rápido (ALUNOS-03) com o telefone (85) 90000-0120.
  {
    id: "alu-17", nome: "Túlio Barreto", dataNascimento: "1995-08-21", genero: "Masculino", cpf: "***.430.465-**",
    telefone: "(85) 90000-0120", email: "tulio.barreto@exemplo.com", status: "em_dia", verificado: true, alunoDesde: "2024-02-10",
    escolaIds: ["esc-meireles"], modalidadeIds: ["mod-arte-marcial"], turmaIds: [],
    contratoAtivoId: null, valorEmAtraso: 0, creditos: 0,
    graduacoes: [{ modalidadeId: "mod-arte-marcial", nivel: 3, data: "2026-06-14", avaliadorId: "ins-rafael" }],
    observacoes: "",
  },
];

/* ---------- Contratos ---------- */

type BaseContrato = [alunoId: string, planoId: string, diaVencimento: number, inicio: string, forma: Contrato["formaPagamento"]];

const basesContrato: BaseContrato[] = [
  ["alu-01", "pln-2mod", 25, "2023-03-25", "cartao_recorrente"],
  ["alu-02", "pln-1mod", 5, "2024-08-05", "cartao_recorrente"],
  ["alu-03", "pln-anual-2mod", 10, "2026-01-10", "cartao_recorrente"],
  ["alu-04", "pln-2mod", 15, "2025-02-15", "pix"],
  ["alu-06", "pln-2mod", 20, "2021-06-20", "cartao_recorrente"],
  ["alu-07", "pln-1mod", 1, "2025-04-01", "pix"],
  ["alu-08", "pln-anual-1mod", 10, "2026-03-10", "cartao_recorrente"],
  ["alu-09", "pln-2mod", 5, "2020-09-05", "cartao_recorrente"],
  ["alu-10", "pln-1mod", 15, "2024-05-15", "pix"],
  ["alu-11", "pln-1mod", 20, "2025-11-20", "cartao_recorrente"],
  ["alu-12", "pln-2mod", 1, "2023-02-01", "pix"],
  ["alu-14", "pln-1mod", 25, "2022-07-25", "cartao_recorrente"],
  ["alu-15", "pln-livre", 15, "2019-10-15", "cartao_recorrente"],
  ["alu-16", "pln-2mod", 10, "2026-01-10", "cartao_recorrente"],
  ["alu-18", "pln-1mod", 5, "2025-08-04", "pix"],
];

function anoMais(dataIso: string, anos: number): string {
  const [a, m, d] = dataIso.split("-");
  return `${Number(a) + anos}-${m}-${d}`;
}

export const contratos: Contrato[] = basesContrato.map(([alunoId, planoId, diaVencimento, inicio, formaPagamento]) => {
  const plano = planos.find((p) => p.id === planoId)!;
  const aluno = alunos.find((a) => a.id === alunoId)!;
  const numero = alunoId.replace("alu-", "");
  const versoes: Contrato["versoes"] =
    alunoId === "alu-01"
      ? [
          { versao: 2, data: "2026-03-25", descricao: "Inclusão de Armas de Corte (upgrade proporcional R$ 56,67)", planoId: "pln-2mod", valorMensal: 320 },
          { versao: 1, data: "2023-03-25", descricao: "Contrato inicial · 1 modalidade", planoId: "pln-1mod", valorMensal: 220 },
        ]
      : [{ versao: 1, data: inicio, descricao: "Contrato inicial", planoId, valorMensal: plano.valorMensal }];

  return {
    id: `ctr-${numero}`,
    numero: `${inicio.slice(0, 4)}-${numero.padStart(4, "0")}`,
    alunoId,
    planoId,
    modalidadeIds: aluno.modalidadeIds,
    valorMensal: plano.valorMensal,
    diaVencimento,
    inicio,
    fim: plano.vigencia === "anual" ? anoMais(inicio, 1) : null,
    status: aluno.status === "trancado" ? "trancado" : "ativo",
    formaPagamento,
    versoes,
  };
});

/* ---------- Parcelas ---------- */

function dataVencimento(ano: number, mes: number, dia: number): string {
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/**
 * Parcelas de agosto a novembro de 2026 para cada contrato.
 * Regras do mock: alunos com status "atraso" têm a(s) última(s) parcela(s) vencida(s) em aberto,
 * somando o `valorEmAtraso` do aluno. Vencimentos até a data de referência estão pagos.
 */
export const parcelas: Parcela[] = contratos.flatMap((c) => {
  const aluno = alunos.find((a) => a.id === c.alunoId)!;
  const meses = [8, 9, 10, 11];
  let emAtrasoRestante = aluno.valorEmAtraso;
  const venceuAteHoje = (iso: string) => iso <= DATA_REFERENCIA;

  // percorre do mais recente para o mais antigo para marcar as atrasadas
  const lista = [...meses].reverse().map((mes): Parcela => {
    const vencimento = dataVencimento(2026, mes, c.diaVencimento);
    let situacao: Parcela["situacao"] = venceuAteHoje(vencimento) ? "paga" : "a_vencer";
    if (venceuAteHoje(vencimento) && emAtrasoRestante > 0) {
      situacao = "atrasada";
      emAtrasoRestante -= c.valorMensal;
    }
    if (c.status === "trancado" && mes >= 10) situacao = "cancelada";
    return {
      id: `par-${c.id.replace("ctr-", "")}-${mes}`,
      contratoId: c.id,
      alunoId: c.alunoId,
      descricao: `Mensalidade ${["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][mes]}/26`,
      vencimento,
      valor: c.valorMensal,
      situacao,
      formaPagamento: c.formaPagamento,
      pagaEm: situacao === "paga" ? vencimento : null,
    };
  });
  return lista.reverse();
});

/* ---------- Caixa e repasse ---------- */

export const caixaDoDia: Caixa = {
  id: "cx-2026-10-08",
  data: DATA_REFERENCIA,
  abertoEm: `${DATA_REFERENCIA}T07:12:00`,
  abertoPor: "usr-rafael",
  status: "aberto",
  lancamentos: [
    { formaPagamento: "pix", quantidade: 6, valor: 1340, baixaAutomatica: true },
    { formaPagamento: "cartao_recorrente", quantidade: 8, valor: 2180, baixaAutomatica: true },
    { formaPagamento: "maquininha", quantidade: 1, valor: 190, baixaAutomatica: false },
    { formaPagamento: "dinheiro", quantidade: 2, valor: 240, baixaAutomatica: false },
  ],
  dinheiroContado: null,
  justificativaDiferenca: null,
  fechadoEm: null,
};

export const aulasPorInstrutor: AulasPorInstrutor[] = [
  { instrutorId: "ins-rafael", previstas: 34, comoSubstituto: 0, substituido: 2 },
  { instrutorId: "ins-julia", previstas: 24, comoSubstituto: 1, substituido: 0 },
  { instrutorId: "ins-henrique", previstas: 14, comoSubstituto: 0, substituido: 1 },
  { instrutorId: "ins-caio", previstas: 8, comoSubstituto: 2, substituido: 0 },
];

/* ---------- CRM ---------- */

export const etapasFunil: { id: EtapaFunil; nome: string }[] = [
  { id: "novo", nome: "Novo" },
  { id: "contato_feito", nome: "Contato feito" },
  { id: "aula_experimental", nome: "Aula experimental" },
  { id: "negociando", nome: "Negociando" },
  { id: "matriculado", nome: "Matriculado" },
  { id: "nao_matriculou", nome: "Não matriculou" },
];

export const motivosPerda: string[] = [
  "Preço",
  "Horário não atende",
  "Distância",
  "Escolheu outra atividade",
  "Sem retorno",
  "Saúde / liberação médica",
];

export const motivosEncerramento: string[] = [
  "Mudança de cidade",
  "Financeiro",
  "Horário",
  "Lesão ou saúde",
  "Insatisfação",
  "Outro",
];

const lead = (
  id: string, nome: string, telefone: string, origem: Lead["origem"], etapa: EtapaFunil,
  modalidadeInteresseId: string, criadoEm: string, motivoPerda: string | null = null,
): Lead => ({
  id, nome, telefone, origem, etapa, modalidadeInteresseId, criadoEm, atualizadoEm: criadoEm, motivoPerda,
  interacoes: [
    {
      data: criadoEm,
      tipo: "entrada",
      descricao: origem === "instagram" ? "Formulário Meta Lead Ads (Instagram)" : origem === "whatsapp" ? "Mensagem no WhatsApp da escola" : "Formulário do site",
      usuarioId: null,
    },
  ],
});

export const leads: Lead[] = [
  lead("led-01", "Mirela Duarte", "(85) 90000-0121", "instagram", "novo", "mod-arte-marcial", "2026-10-08T14:10:00"),
  lead("led-02", "Paulo Cordeiro", "(85) 90000-0122", "whatsapp", "novo", "mod-arqueria", "2026-10-08T11:02:00"),
  lead("led-03", "Lorena e filho (8 anos)", "(85) 90000-0123", "site", "novo", "mod-acrobacia", "2026-10-07T19:40:00"),
  lead("led-04", "Thales Medeiros", "(85) 90000-0124", "instagram", "contato_feito", "mod-armas-de-corte", "2026-10-07T09:15:00"),
  lead("led-05", "Raquel Fonseca", "(85) 90000-0125", "whatsapp", "contato_feito", "mod-tai-chi", "2026-10-06T16:20:00"),
  lead("led-06", "Elisa Cavalcanti", "(85) 90000-0106", "instagram", "aula_experimental", "mod-arqueria", "2026-10-04T10:00:00"),
  lead("led-07", "Nádia Carvalho", "(85) 90000-0115", "site", "aula_experimental", "mod-acrobacia", "2026-10-05T21:30:00"),
  lead("led-08", "Gilberto Siqueira", "(85) 90000-0126", "instagram", "negociando", "mod-arte-marcial", "2026-10-02T18:00:00"),
  lead("led-09", "Sabrina Holanda", "(85) 90000-0127", "whatsapp", "negociando", "mod-sintonia", "2026-10-01T08:45:00"),
  lead("led-10", "Ronaldo Peixoto", "(85) 90000-0118", "instagram", "matriculado", "mod-ritmo", "2025-12-28T13:00:00"),
  lead("led-11", "Letícia Andrade", "(85) 90000-0113", "site", "matriculado", "mod-sintonia", "2025-11-12T20:10:00"),
  lead("led-12", "Flávio Ximenes", "(85) 90000-0128", "whatsapp", "nao_matriculou", "mod-arte-marcial", "2026-09-30T17:25:00", "Horário não atende"),
];

/* ---------- Feed, itinerâncias e indicadores ---------- */

export const feed: PublicacaoFeed[] = [
  { id: "pub-01", tipo: "feriado", titulo: "Nossa Senhora Aparecida", texto: "Sem aulas na segunda. A reposição de Arte Marcial fica para sábado às 11:00.", data: "2026-10-12", autorId: "usr-rafael" },
  { id: "pub-02", tipo: "itinerancia", titulo: "Seminário de Armas de Corte com Mestre Henrique", texto: "Sábado, 14:00 às 17:00. 18 de 25 vagas preenchidas.", data: "2026-10-17", autorId: "usr-rafael" },
  { id: "pub-03", tipo: "evento", titulo: "Exame de graduação · Arte Marcial", texto: "Inscrições até 20/10. 11 alunos aptos.", data: "2026-10-24", autorId: "usr-rafael" },
];

export const itinerancias: Itinerancia[] = [
  {
    id: "iti-01", titulo: "Seminário de Armas de Corte", ministranteNome: "Mestre Henrique Sales", escolaAnfitriaId: "esc-montese",
    modalidadeId: "mod-armas-de-corte", data: "2026-10-17T14:00:00", valorInscricao: 150, inscritos: 18, vagas: 25,
    split: { escola: 60, ministrante: 30, federacao: 10 },
  },
  {
    id: "iti-02", titulo: "Intensivo de Arqueria Meditativa", ministranteNome: "Instrutor convidado · Pa-Kua João Pessoa", escolaAnfitriaId: "esc-montese",
    modalidadeId: "mod-arqueria", data: "2026-11-07T09:00:00", valorInscricao: 180, inscritos: 6, vagas: 16,
    split: { escola: 50, ministrante: 40, federacao: 10 },
  },
];

export const indicadoresInicio: IndicadoresInicio = {
  matriculasAtivas: 142,
  novasMatriculasMes: 6,
  trancadas: 3,
  presencaHoje: 7,
  capacidadeHoje: 45,
  recebidoMes: 18430,
  previstoMes: 31260,
  valorEmAtraso: alunos.reduce((soma, a) => soma + a.valorEmAtraso, 0),
  alunosEmAtraso: alunos.filter((a) => a.status === "atraso").length,
  leadsNovos: leads.filter((l) => l.etapa === "novo").length,
};

/* ---------- Comunicação e mensagens ---------- */

export const contatos: Contato[] = [
  { id: "cto-1", alunoId: "alu-01", tipo: "mensagem", texto: "Confirmou presença no exame de graduação.", data: "2026-09-28", porId: "usr-rafael" },
  { id: "cto-2", alunoId: "alu-02", tipo: "ligacao", texto: "Ligação sobre a mensalidade em aberto. Vai pagar na sexta.", data: "2026-10-02", porId: "usr-rafael" },
];

export const templates: TemplateMensagem[] = [
  { id: "tpl-cobranca", tipo: "cobranca", nome: "Cobrança", texto: "Olá, {nome}! Tudo bem? Aqui é da {escola}. Consta em aberto {valor}, com vencimento em {vencimento}. Para pagar: {link}. Se já pagou, desconsidere." },
  { id: "tpl-boas-vindas", tipo: "boas_vindas", nome: "Boas-vindas", texto: "Olá, {nome}! Que bom ter você na {escola}. Qualquer dúvida, é só responder por aqui." },
  { id: "tpl-lembrete", tipo: "lembrete_aula", nome: "Lembrete de aula", texto: "Olá, {nome}! Passando para lembrar da sua aula de hoje na {escola}." },
  { id: "tpl-aniversario", tipo: "aniversario", nome: "Aniversário", texto: "Feliz aniversário, {nome}! Um abraço de toda a {escola}." },
];

/* ---------- Pagamentos lançados no Octa ---------- */

export const pagamentos: Pagamento[] = [];

export const fechamentos: FechamentoCaixa[] = [
  { id: "fec-1", data: "2026-10-07", total: 1875, dinheiroContado: 230, diferenca: -10, justificativa: "Troco a mais para um aluno.", fechadoPor: "Rafael", reabertoPor: null },
  { id: "fec-2", data: "2026-10-06", total: 2410, dinheiroContado: 120, diferenca: 0, justificativa: null, fechadoPor: "Rafael", reabertoPor: null },
];

export const vendas: ItemDoAluno[] = [
  { id: "ven-1", alunoId: "alu-01", descricao: "Uniforme (kimono)", data: "2026-08-12", valor: 180 },
  { id: "ven-2", alunoId: "alu-01", descricao: "Faixa amarela", data: "2026-09-20", valor: 45 },
  { id: "ven-3", alunoId: "alu-02", descricao: "Apostila", data: "2026-09-02", valor: 60 },
];

export const servicosContratados: ItemDoAluno[] = [
  { id: "srv-1", alunoId: "alu-01", descricao: "Aula particular de Arco e Flecha", data: "2026-09-28", valor: 120 },
  { id: "srv-2", alunoId: "alu-03", descricao: "Exame de graduação", data: "2026-10-03", valor: 90 },
];

export const motivos = motivosEncerramento.map((nome, i) => ({ id: `mot-${i + 1}`, nome, ativo: true }));

export const formasAceitas: Record<FormaPagamento, boolean> = { pix: true, cartao_recorrente: true, dinheiro: true, maquininha: true };

export const modelosContrato = [
  {
    id: "mensal",
    nome: "Contrato mensal",
    texto: "CONTRATO DE PRESTAÇÃO DE SERVIÇOS\n\n{escola} e {nome}, CPF {cpf}, combinam o plano {plano}, de vigência {vigencia}, no valor de {valor} por mês, com vencimento em {vencimento}.\n\nO cancelamento pode ser pedido a qualquer momento na recepção.",
  },
  {
    id: "anual",
    nome: "Contrato anual",
    texto: "CONTRATO ANUAL\n\n{escola} e {nome}, CPF {cpf}, combinam o plano {plano} por 12 meses, em 12 parcelas de {valor}, com vencimento em {vencimento}.",
  },
];

export const catalogoServicos = [
  { id: "cat-1", nome: "Aula particular", tipo: "Aula particular", valor: 120, duracaoMinutos: 60, ativo: true },
  { id: "cat-2", nome: "Curso intensivo de fim de semana", tipo: "Curso intensivo", valor: 280, duracaoMinutos: 480, ativo: true },
  { id: "cat-3", nome: "Curso terapêutico", tipo: "Curso terapêutico", valor: 160, duracaoMinutos: 90, ativo: true },
];

export const cupons: Cupom[] = [
  { id: "cup-1", codigo: "BEMVINDO10", tipo: "percentual", valor: 10, validade: "2026-12-31", limite: 50, usos: 7, planoIds: [], ativo: true },
  { id: "cup-2", codigo: "INVERNO", tipo: "fixo", valor: 30, validade: "2026-08-31", limite: 20, usos: 12, planoIds: [], ativo: true },
  { id: "cup-3", codigo: "AMIGO", tipo: "fixo", valor: 40, validade: "2026-12-31", limite: 5, usos: 5, planoIds: [], ativo: true },
];

export const metas = [{ id: "meta-1", mes: "2026-10", matriculas: 10, receita: 30000, ativos: 150, ativo: true }];

/* ---------- Arquivos de exemplo da NextFit (BASE-03), com dados fictícios ---------- */

export const arquivosDeExemplo: { nome: string; conteudo: string }[] = [
  {
    nome: "Clientes.csv",
    conteudo: [
      "Nome;CPF;Celular;E-mail;Data Nascimento;Endereço;Data Cadastro;Situação;Contrato;Início Contrato;Fim Contrato;Observação",
      "MARTA CLÁUDIA SEIXAS;52998224725;85987651001;marta.seixas@exemplo.com;12/03/1994;Rua das Flores, 10;05/02/2025;Ativo;1 modalidade · 2x por semana;05/02/2026;;Veio por indicação",
      "jonas de sá;111.444.777-35;987651002;;08/11/1988;Rua A, 200;10/06/2025;Ativo;2 modalidades · 4x por semana;10/06/2026;;",
      "Paulo Leandro Lessa;39053344700;85987651003;;01/07/2000;;11/01/2026;Ativo;1 modalidade · 2x por semana;11/01/2026;;",
      ";;85987651004;;;;12/01/2026;Ativo;;;;",
      "Larissa Maia;12345678909;85987651005;larissa.maia@exemplo.com;23/09/1991;;03/03/2026;Ativo;Plano Família;03/03/2026;;",
      "LARISSA MAIA;123.456.789-09;85987651005;;23/09/1991;;03/03/2026;Ativo;Plano Família;03/03/2026;;",
      "Renata Neves;;85987651006;;14/05/2013;;20/04/2026;Ativo;1 modalidade · 2x por semana;20/04/2026;;Responsável: Aline Neves",
      "Túlio Barreto;;85900000120;tulio.barreto@exemplo.com;21/08/1995;;10/02/2024;Ativo;2 modalidades · 4x por semana;10/02/2026;;",
    ].join("\n"),
  },
  {
    nome: "Clientes por contrato.csv",
    conteudo: [
      "Cliente;CPF;Contrato;Valor;Início Contrato;Fim Contrato;Dia Vencimento;Graduação",
      "MARTA CLÁUDIA SEIXAS;52998224725;1 modalidade · 2x por semana;220,00;05/02/2026;;5;Amarela",
      "jonas de sá;11144477735;2 modalidades · 4x por semana;320,00;10/06/2026;;10;Branca",
      "Larissa Maia;12345678909;Plano Família;380,00;03/03/2026;;3;",
    ].join("\n"),
  },
  {
    nome: "Contas a receber.csv",
    conteudo: [
      "Cliente;CPF;Descrição;Vencimento;Valor;Pago em",
      "MARTA CLÁUDIA SEIXAS;52998224725;Mensalidade set/26;05/09/2026;220,00;04/09/2026",
      "MARTA CLÁUDIA SEIXAS;52998224725;Mensalidade out/26;05/10/2026;220,00;",
      "jonas de sá;11144477735;Mensalidade out/26;10/10/2026;320,00;",
      "jonas de sá;11144477735;Mensalidade jan/24;10/01/2024;290,00;08/01/2024",
      "Larissa Maia;12345678909;Mensalidade out/26;03/10/2026;380,00;",
    ].join("\n"),
  },
];

export const lotes: LoteImportacao[] = [
  {
    id: "lot-exemplo",
    numero: 1,
    data: "2026-09-01",
    por: "Rafael Lima",
    origem: "generica",
    quantidades: { alunos: 0, vinculos: 2, planos: 0, contratos: 0, parcelas: 0, ignorados: 1 },
    desfeito: true,
    criados: { alunos: [], vinculos: [], planos: [], contratos: [], parcelas: [] },
  },
];

/** Conta de pagamento e notificações, por escola (CONFIG-08). Começa com o exemplo. */
export const ajustes: Record<string, import("@/types").Ajustes> = {};

export const ajustesDeExemplo: import("@/types").Ajustes = {
  conta: { banco: "Banco de exemplo (000)", agencia: "0001", conta: "12345-6", titular: "Escola Pa-Kua" },
  notificacoes: { vencimento: true, diasAntes: 3, atraso: true, aula: false },
};
