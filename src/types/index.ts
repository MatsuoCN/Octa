/**
 * Tipos do domínio do Octa.
 * Datas sempre em ISO 8601 (AAAA-MM-DD ou AAAA-MM-DDTHH:mm:ss) e valores em reais (number).
 * O backend deve devolver os mesmos formatos para que a troca mock -> API seja transparente.
 */

export type Id = string;

/* ---------- Organização ---------- */

export interface Escola {
  id: Id;
  nome: string;
  cidade: string;
  uf: string;
  federacaoId: Id;
  /** Modalidades que a escola não oferece agora (ADMIN-04). Somem da grade, dos filtros e da matrícula. */
  modalidadesDesativadas?: Id[];
  cnpj?: string;
  cep?: string;
  endereco?: string;
  telefone?: string;
  email?: string;
}

export type PerfilAcesso = "dono" | "gestor" | "instrutor" | "recepcao";

export interface Usuario {
  id: Id;
  nome: string;
  email: string;
  perfil: PerfilAcesso;
  escolaId: Id;
  /** Quem administra mais de uma unidade. */
  escolaIds?: Id[];
  ativo?: boolean;
  /** Convidado e ainda não entrou. */
  convite?: boolean;
  instrutorId?: Id;
}

/* ---------- Oferta ---------- */

export type ModalidadeNome =
  | "Arte Marcial"
  | "Arqueria"
  | "Acrobacia"
  | "Armas de Corte"
  | "Tai Chi"
  | "Sintonia"
  | "Pa-Kua Ritmo"
  | "Pa-Kua Chi";

export interface Modalidade {
  id: Id;
  nome: ModalidadeNome;
  /** Cor usada em turmas, chips e etiquetas. */
  cor: string;
  usaGraduacao: boolean;
  /** Níveis de graduação em ordem, do primeiro (ordem 1) ao último (ADMIN-04). */
  niveis: NivelGraduacao[];
}

/**
 * Um nível de graduação. A `ordem` é o número guardado em Graduacao.nivel:
 * nível 1 = primeiro da lista (ex.: Branca).
 */
export interface NivelGraduacao {
  ordem: number;
  nome: string;
}

export type Vigencia = "mensal" | "semestral" | "anual";

export interface Plano {
  id: Id;
  nome: string;
  valorMensal: number;
  /** Quantidade de modalidades que o plano permite. 8 = livre. */
  quantidadeModalidades: number;
  aulasPorSemana: number | null;
  vigencia: Vigencia;
  ativo: boolean;
}

export interface Sala {
  id: Id;
  nome: string;
  capacidade: number;
  ativo: boolean;
}

export interface Instrutor {
  id: Id;
  nome: string;
  titulo: "Mestre" | "Instrutor";
  modalidadeIds: Id[];
}

/** 0 = segunda ... 5 = sábado */
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5;

export interface Turma {
  id: Id;
  /** Sem valor, é da escola padrão do mock. */
  escolaId?: Id;
  modalidadeId: Id;
  diaSemana: DiaSemana;
  horario: string; // "19:00"
  duracaoMinutos: number;
  capacidade: number;
  ocupacao: number;
  instrutorId: Id;
  sala: string;
  /** Turma desativada não aparece na grade nem na chamada (TURMAS-03). */
  inativa?: boolean;
  /** Alunos esperando uma vaga (TURMAS-04). */
  listaEspera?: Id[];
}

/**
 * Resumo de uma chamada salva: uma aula de uma turma numa data.
 * A tela de chamada (TURMAS-05) grava; o Início e os relatórios leem.
 */
export interface RegistroChamada {
  id: Id;
  turmaId: Id;
  /** AAAA-MM-DD */
  data: string;
  /** Quem deu a aula. Diferente do instrutor da turma quando houve substituição. */
  instrutorId: Id;
  presentes: number;
  /** Quem estava presente (TURMAS-05). */
  alunoIds?: Id[];
  /** Instrutor da turma que foi substituído nesta aula (TURMAS-06). */
  substituidoId?: Id | null;
}

/* ---------- Pessoas ---------- */

export type StatusAluno = "em_dia" | "atraso" | "experimental" | "trancado" | "inativo";
export type Genero = "Feminino" | "Masculino" | "Outro" | "Não declarado";

export interface Graduacao {
  modalidadeId: Id;
  nivel: number;
  data: string;
  avaliadorId: Id | null;
}

export interface Aluno {
  id: Id;
  nome: string;
  dataNascimento: string;
  genero: Genero;
  /** CPF do aluno ou, para menores, do responsável. Já mascarado no mock. */
  cpf: string | null;
  telefone: string;
  email: string | null;
  status: StatusAluno;
  verificado: boolean;
  alunoDesde: string;
  escolaIds: Id[];
  modalidadeIds: Id[];
  turmaIds: Id[];
  contratoAtivoId: Id | null;
  valorEmAtraso: number;
  creditos: number;
  graduacoes: Graduacao[];
  observacoes: string;
  /** Nomes dos arquivos anexados (o envio de verdade fica para depois). */
  documentos?: string[];
  trancamento?: { inicio: string; fim: string };
  encerramento?: { motivo: string; data: string };
  /** Cadastro recebido pelo convite, esperando conferência (ALUNOS-05). */
  conferir?: boolean;
  responsavel?: Responsavel;
  /* Cadastro completo (ALUNOS-04): opcionais, porque o cadastro rápido não pede. */
  endereco?: Endereco;
  contatoEmergencia?: ContatoEmergencia;
  /** Data (AAAA-MM-DD) em que o aluno ou o responsável aceitou os termos e a política de privacidade. */
  termosAceitosEm?: string;
}

export interface Responsavel {
  nome: string;
  telefone: string;
  /** Ex.: "Mãe", "Pai", "Avó". */
  parentesco?: string;
}

export interface Endereco {
  /** Só números, 8 dígitos. */
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
}

export interface ContatoEmergencia {
  nome: string;
  telefone: string;
  parentesco: string;
}

/**
 * Campos que o cadastro completo pode alterar. `null` em responsavel, endereco ou
 * contatoEmergencia remove o dado (ex.: aluno que fez 18 anos não precisa mais de responsável).
 */
export interface AtualizacaoAluno {
  nome?: string;
  telefone?: string;
  dataNascimento?: string;
  genero?: Genero;
  cpf?: string | null;
  email?: string | null;
  responsavel?: Responsavel | null;
  endereco?: Endereco | null;
  contatoEmergencia?: ContatoEmergencia | null;
  termosAceitosEm?: string;
}

/** Resposta da busca por CEP. */
export interface EnderecoPorCep {
  cep: string;
  logradouro: string;
  bairro: string;
  cidade: string;
  uf: string;
}

/** Dados do cadastro rápido (ALUNOS-03). Só nome e telefone são obrigatórios. */
export interface NovoAluno {
  nome: string;
  telefone: string;
  /** AAAA-MM-DD ou vazio, quando não informado. */
  dataNascimento: string;
  /** Modalidade de interesse, ou vazio. */
  modalidadeId: string;
  /** Só números, ou vazio. */
  cpf: string;
  /** Obrigatório para menores de 18 anos. */
  responsavel?: { nome: string; telefone: string };
  /** Só no cadastro pelo convite: escola do link, a conferir pela recepção. */
  convite?: { escolaId: Id };
}

/* ---------- Acordo ---------- */

export type StatusContrato = "ativo" | "trancado" | "encerrado";
export type FormaPagamento = "cartao_recorrente" | "pix" | "dinheiro" | "maquininha";

export interface VersaoContrato {
  versao: number;
  data: string;
  descricao: string;
  planoId: Id;
  valorMensal: number;
}

export interface Contrato {
  id: Id;
  numero: string;
  alunoId: Id;
  planoId: Id;
  modalidadeIds: Id[];
  /** Valor travado no momento da contratação ou do último aditivo. */
  valorMensal: number;
  diaVencimento: number;
  inicio: string;
  fim: string | null;
  status: StatusContrato;
  formaPagamento: FormaPagamento;
  versoes: VersaoContrato[];
}

/* ---------- Dinheiro ---------- */

export type SituacaoParcela = "paga" | "a_vencer" | "atrasada" | "cancelada";

export interface Parcela {
  id: Id;
  contratoId: Id;
  alunoId: Id;
  descricao: string;
  vencimento: string;
  valor: number;
  situacao: SituacaoParcela;
  formaPagamento: FormaPagamento;
  pagaEm: string | null;
}

export interface LancamentoCaixa {
  formaPagamento: FormaPagamento;
  quantidade: number;
  valor: number;
  baixaAutomatica: boolean;
}

export interface Caixa {
  id: Id;
  data: string;
  abertoEm: string;
  abertoPor: Id;
  status: "aberto" | "fechado";
  lancamentos: LancamentoCaixa[];
  dinheiroContado: number | null;
  justificativaDiferenca: string | null;
  fechadoEm: string | null;
}

export interface AulasPorInstrutor {
  instrutorId: Id;
  previstas: number;
  comoSubstituto: number;
  substituido: number;
}

/* ---------- Captação ---------- */

export type EtapaFunil =
  | "novo"
  | "contato_feito"
  | "aula_experimental"
  | "negociando"
  | "matriculado"
  | "nao_matriculou";

export type OrigemLead = "instagram" | "whatsapp" | "site";

export interface InteracaoLead {
  data: string;
  tipo: "entrada" | "mensagem" | "ligacao" | "experimental" | "nota";
  descricao: string;
  usuarioId: Id | null;
}

export interface Lead {
  id: Id;
  nome: string;
  telefone: string;
  origem: OrigemLead;
  etapa: EtapaFunil;
  modalidadeInteresseId: Id;
  criadoEm: string;
  atualizadoEm: string;
  motivoPerda: string | null;
  interacoes: InteracaoLead[];
}

/* ---------- Comunicação e federação ---------- */

export type TipoPublicacao = "noticia" | "aviso" | "evento" | "feriado" | "itinerancia";

export interface PublicacaoFeed {
  id: Id;
  ativo?: boolean;
  /** Agendada: antes desta data não aparece. */
  publicarEm?: string;
  tipo: TipoPublicacao;
  titulo: string;
  texto: string;
  data: string;
  autorId: Id;
}

export interface Itinerancia {
  id: Id;
  titulo: string;
  ministranteNome: string;
  escolaAnfitriaId: Id;
  modalidadeId: Id;
  data: string;
  valorInscricao: number;
  inscritos: number;
  vagas: number;
  split: { escola: number; ministrante: number; federacao: number };
}

/* ---------- Início ---------- */

export interface IndicadoresInicio {
  matriculasAtivas: number;
  novasMatriculasMes: number;
  trancadas: number;
  /** Presentes nas chamadas já feitas hoje. */
  presencaHoje: number;
  /** Matriculados em todas as aulas de hoje (quantos poderiam vir). */
  capacidadeHoje: number;
  recebidoMes: number;
  previstoMes: number;
  valorEmAtraso: number;
  alunosEmAtraso: number;
  leadsNovos: number;
}

/** Registro na aba Comunicação do aluno (ALUNOS-14). */
export interface Contato {
  id: Id;
  alunoId: Id;
  tipo: "mensagem" | "ligacao" | "lembrete" | "cobranca";
  texto: string;
  /** AAAA-MM-DD */
  data: string;
  porId: Id;
}

export type TipoTemplate = "cobranca" | "boas_vindas" | "lembrete_aula" | "aniversario";

export interface TemplateMensagem {
  id: Id;
  tipo: TipoTemplate;
  nome: string;
  /** Aceita {nome}, {valor}, {vencimento}, {link} e {escola}. */
  texto: string;
}

/** Pagamento lançado no Octa (FINANCEIRO-05). Sem parcela, é venda avulsa. */
export interface Pagamento {
  id: Id;
  parcelaId: Id | null;
  alunoId: Id | null;
  descricao: string;
  formaPagamento: FormaPagamento;
  valor: number;
  data: string;
}

/** Um fechamento de caixa (FINANCEIRO-06), com a reabertura quando houver. */
export interface FechamentoCaixa {
  id: Id;
  data: string;
  total: number;
  dinheiroContado: number;
  diferenca: number;
  justificativa: string | null;
  fechadoPor: string;
  reabertoPor: string | null;
}

/** Venda avulsa ou serviço do aluno (ALUNOS-14). */
export interface ItemDoAluno {
  id: Id;
  alunoId: Id;
  descricao: string;
  data: string;
  valor: number;
}

/** Um lote importado (CONFIG-06/07), com o que ele criou para poder desfazer. */
export interface LoteImportacao {
  id: Id;
  numero: number;
  data: string;
  por: string;
  origem: "nextfit" | "generica";
  quantidades: { alunos: number; vinculos: number; planos: number; contratos: number; parcelas: number; ignorados: number };
  desfeito: boolean;
  criados: { alunos: Id[]; vinculos: Id[]; planos: Id[]; contratos: Id[]; parcelas: Id[] };
}

/** Conta que vai receber os pagamentos e lembretes automáticos (CONFIG-08). */
export interface Ajustes {
  conta: { banco: string; agencia: string; conta: string; titular: string };
  notificacoes: { vencimento: boolean; diasAntes: number; atraso: boolean; aula: boolean };
}
