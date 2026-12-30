/**
 * Camada de acesso a dados do Octa.
 *
 * Toda tela busca dados por aqui. A função `resolver` decide, em um único lugar,
 * se a resposta vem dos dados mockados (`mockData.ts`) ou do backend.
 *
 * Variáveis de ambiente (ver `.env.example`):
 *   NEXT_PUBLIC_DATA_SOURCE   "mock" (padrão) ou "api"
 *   NEXT_PUBLIC_API_URL       URL base do backend, ex.: http://localhost:8080/api
 *   NEXT_PUBLIC_MOCK_DELAY_MS atraso artificial no modo mock, para ver os carregamentos (padrão 800)
 *   NEXT_PUBLIC_MOCK_ERROR    "1" simula falha em toda chamada ao mock, para testar as telas de erro
 *
 * Quando um endpoint do backend ficar pronto antes dos outros, dá para ligá-lo sozinho
 * passando `fonte: "api"` na chamada, sem mudar a variável global.
 */
import { cookies } from "next/headers";
import * as mock from "@/lib/mockData";
import { CADASTROS, type ItemCadastro } from "@/lib/cadastros";
import { diasAte, MENSALIDADES, proporcional, vencimentos } from "@/lib/contratos";
import { aplicarCupom } from "@/lib/cupons";
import { diaDaSemanaDaData } from "@/lib/horarioEscola";
import { cpfValido } from "@/lib/cadastroAluno";
import { parcelasQueEntram, type AlunoImportado } from "@/lib/importacao/dados";
import { semAcento } from "@/lib/importacao/leitura";
import { definirPermissao, type Acao } from "@/lib/permissoes";
import type {
  Aluno,
  AtualizacaoAluno,
  AulasPorInstrutor,
  Caixa,
  Contrato,
  DiaSemana,
  Escola,
  EnderecoPorCep,
  Graduacao,
  EtapaFunil,
  IndicadoresInicio,
  Instrutor,
  Itinerancia,
  Lead,
  Modalidade,
  NivelGraduacao,
  NovoAluno,
  Parcela,
  Plano,
  PublicacaoFeed,
  RegistroChamada,
  Sala,
  SituacaoParcela,
  StatusAluno,
  Turma,
  Usuario,
  Contato,
  TemplateMensagem,
  Pagamento,
  FormaPagamento,
  FechamentoCaixa,
  ItemDoAluno,
  PerfilAcesso,
  LoteImportacao,
  Ajustes,
} from "@/types";

/* ======================================================================
 * Configuração
 * ==================================================================== */

export type FonteDados = "mock" | "api";

export const FONTE_PADRAO: FonteDados =
  process.env.NEXT_PUBLIC_DATA_SOURCE === "api" ? "api" : "mock";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
const atraso = Number(process.env.NEXT_PUBLIC_MOCK_DELAY_MS || 800);
const MOCK_DELAY_MS = Number.isFinite(atraso) && atraso > 0 ? atraso : 0;
const MOCK_ERROR = ["1", "true"].includes(process.env.NEXT_PUBLIC_MOCK_ERROR ?? "");

type Primitivo = string | number | boolean;
type Params = Record<string, Primitivo | Primitivo[] | null | undefined>;

export interface ResolverOptions<T> {
  /** Caminho no backend, relativo a NEXT_PUBLIC_API_URL. Ex.: "/alunos" */
  endpoint: string;
  /** Valor devolvido no modo mock. Pode ser uma função, para filtrar ou montar a resposta. */
  mock: T | (() => T);
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Viram query string no modo API (valores nulos ou vazios são ignorados). */
  params?: Params;
  /** Corpo da requisição, enviado como JSON. */
  body?: unknown;
  /** Força a fonte só para esta chamada. Sem isso, vale NEXT_PUBLIC_DATA_SOURCE. */
  fonte?: FonteDados;
  /** Opções extras do fetch (headers, cache, next.revalidate, signal...). */
  init?: RequestInit;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly endpoint: string,
    public readonly detalhes?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/* ======================================================================
 * Resolver
 * ==================================================================== */

/**
 * Busca um recurso no mock ou no backend, conforme a fonte configurada.
 *
 * No modo mock, devolve uma cópia profunda do dado, para que nenhuma tela
 * altere o `mockData` por engano entre uma chamada e outra.
 */
export async function resolver<T>(opts: ResolverOptions<T>): Promise<T> {
  const fonte = opts.fonte ?? FONTE_PADRAO;
  return fonte === "mock" ? resolverMock(opts) : resolverApi(opts);
}

export const COOKIE_ESCOLA = "octa-escola";

async function resolverMock<T>({ mock: valor, endpoint }: ResolverOptions<T>): Promise<T> {
  if (MOCK_DELAY_MS > 0) {
    await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  }
  if (MOCK_ERROR) {
    throw new ApiError("Erro simulado: não foi possível falar com o servidor. Tente de novo.", 500, endpoint);
  }
  // A escola escolhida fica num cookie. A leitura do mock vem logo em seguida, sem await no meio.
  const escola = (await cookies()).get(COOKIE_ESCOLA)?.value;
  mock.usarEscola(escola ?? mock.ESCOLA_PADRAO);
  const dado = typeof valor === "function" ? (valor as () => T)() : valor;
  return structuredClone(dado);
}

async function resolverApi<T>({ endpoint, method = "GET", params, body, init }: ResolverOptions<T>): Promise<T> {
  if (!API_URL) {
    throw new ApiError(
      "NEXT_PUBLIC_API_URL não está definida. Configure o .env.local ou use NEXT_PUBLIC_DATA_SOURCE=mock.",
      0,
      endpoint,
    );
  }

  const url = `${API_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}${montarQuery(params)}`;

  let resposta: Response;
  try {
    resposta = await fetch(url, {
      ...init,
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (erro) {
    throw new ApiError(`Não foi possível conectar ao backend em ${API_URL}.`, 0, endpoint, erro);
  }

  if (!resposta.ok) {
    const detalhes = await resposta.json().catch(() => undefined);
    throw new ApiError(`O backend respondeu ${resposta.status} em ${method} ${endpoint}.`, resposta.status, endpoint, detalhes);
  }

  if (resposta.status === 204) return undefined as T;
  return (await resposta.json()) as T;
}

function montarQuery(params?: Params): string {
  if (!params) return "";
  const busca = new URLSearchParams();
  for (const [chave, valor] of Object.entries(params)) {
    if (valor === undefined || valor === null || valor === "") continue;
    if (Array.isArray(valor)) valor.forEach((v) => busca.append(chave, String(v)));
    else busca.set(chave, String(valor));
  }
  const texto = busca.toString();
  return texto ? `?${texto}` : "";
}

/* ======================================================================
 * Utilitários do modo mock
 * ==================================================================== */

function porId<T extends { id: string }>(lista: T[], id: string, recurso: string): T {
  const item = lista.find((x) => x.id === id);
  if (!item) throw new ApiError(`${recurso} ${id} não encontrado.`, 404, `/${recurso}/${id}`);
  return item;
}

const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/* ======================================================================
 * Organização
 * ==================================================================== */

export const getEscolaAtual = () =>
  resolver<Escola>({
    endpoint: "/escolas/atual",
    mock: () => porId(mock.escolas, mock.escolaAtualId, "escolas"),
  });

export const getEscolas = () => resolver<Escola[]>({ endpoint: "/escolas", mock: mock.escolas });

export const getEscola = (id: string) =>
  resolver<Escola>({ endpoint: `/escolas/${id}`, mock: () => porId(mock.escolas, id, "escolas") });

export const getUsuarioAtual = () =>
  resolver<Usuario>({
    endpoint: "/usuarios/me",
    mock: () => porId(mock.usuarios, mock.usuarioAtualId, "usuarios"),
  });

/* ======================================================================
 * Cadastros base
 * ==================================================================== */

/** Modalidades desativadas na escola atual (ADMIN-04). */
function modalidadesDesativadasNoMock(): Set<string> {
  return new Set(porId(mock.escolas, mock.escolaAtualId, "escolas").modalidadesDesativadas ?? []);
}

/**
 * Modalidades da escola atual. Por padrão só as ativas: é o que aparece na grade,
 * nos filtros e na matrícula. Telas de histórico e o Administrativo pedem `incluirDesativadas`.
 */
export const getModalidades = ({ incluirDesativadas = false }: { incluirDesativadas?: boolean } = {}) =>
  resolver<Modalidade[]>({
    endpoint: "/modalidades",
    params: incluirDesativadas ? { incluirDesativadas: "true" } : {},
    mock: () => {
      const desativadas = modalidadesDesativadasNoMock();
      return incluirDesativadas ? mock.modalidades : mock.modalidades.filter((m) => !desativadas.has(m.id));
    },
  });

/** Ids das modalidades desativadas na escola atual. */
export const getModalidadesDesativadas = () =>
  resolver<string[]>({ endpoint: "/modalidades/desativadas", mock: () => [...modalidadesDesativadasNoMock()] });

/** Ativa ou desativa uma modalidade na escola atual (ADMIN-04). */
export const definirModalidadeAtiva = (modalidadeId: string, ativa: boolean) =>
  resolver<string[]>({
    endpoint: `/modalidades/${modalidadeId}/ativa`,
    method: "PUT",
    body: { ativa },
    mock: () => {
      porId(mock.modalidades, modalidadeId, "modalidades");
      const escola = porId(mock.escolas, mock.escolaAtualId, "escolas");
      const desativadas = new Set(escola.modalidadesDesativadas ?? []);
      if (ativa) desativadas.delete(modalidadeId);
      else desativadas.add(modalidadeId);
      escola.modalidadesDesativadas = [...desativadas];
      return escola.modalidadesDesativadas;
    },
  });

/** Troca a lista de níveis de graduação de uma modalidade (nome e ordem). */
export const salvarNiveisDaModalidade = (modalidadeId: string, niveis: NivelGraduacao[]) =>
  resolver<Modalidade>({
    endpoint: `/modalidades/${modalidadeId}/niveis`,
    method: "PUT",
    body: niveis,
    mock: () => {
      const modalidade = porId(mock.modalidades, modalidadeId, "modalidades");
      modalidade.niveis = niveis.map((n) => ({ ...n }));
      return modalidade;
    },
  });

/** Só os ativos; `todos` serve para mostrar o nome de planos desativados em contratos antigos. */
export const getPlanos = ({ todos = false }: { todos?: boolean } = {}) =>
  resolver<Plano[]>({ endpoint: "/planos", mock: () => mock.planos.filter((p) => todos || p.ativo) });

export const getInstrutores = () => resolver<Instrutor[]>({ endpoint: "/instrutores", mock: mock.instrutores });

export const getMotivosEncerramento = () =>
  resolver<string[]>({
    endpoint: "/motivos-encerramento",
    mock: () => mock.motivos.filter((m) => m.ativo).map((m) => m.nome),
  });

/* ======================================================================
 * Alunos
 * ==================================================================== */

export interface FiltroAlunos {
  status?: StatusAluno;
  modalidadeId?: string;
  turmaId?: string;
  /** Nome, CPF ou telefone. */
  busca?: string;
}

/** Alunos da escola atual. O cadastro é único na federação; cada escola vê só os vinculados a ela. */
export const getAlunos = (filtro: FiltroAlunos = {}) =>
  resolver<Aluno[]>({
    endpoint: "/alunos",
    params: { ...filtro },
    mock: () => {
      const termo = filtro.busca ? normalizar(filtro.busca) : "";
      const digitos = filtro.busca?.replace(/\D/g, "") ?? "";
      return mock.alunos.filter(
        (a) =>
          a.escolaIds.includes(mock.escolaAtualId) &&
          (!filtro.status || a.status === filtro.status) &&
          (!filtro.modalidadeId || a.modalidadeIds.includes(filtro.modalidadeId)) &&
          (!filtro.turmaId || a.turmaIds.includes(filtro.turmaId)) &&
          (!termo ||
            normalizar(a.nome).includes(termo) ||
            (digitos.length >= 3 && a.telefone.replace(/\D/g, "").includes(digitos))),
      );
    },
  });

export const getAluno = (id: string) =>
  resolver<Aluno>({ endpoint: `/alunos/${id}`, mock: () => porId(mock.alunos, id, "alunos") });

/* ---------- Gravações de aluno (no mock, alteram os dados em memória) ---------- */

const soDigitos = (texto: string) => texto.replace(/\D/g, "");

/**
 * Procura, em toda a federação, um aluno com o mesmo telefone ou CPF.
 * Devolve null quando não há ninguém. CPFs mascarados no mock ("***.482.113-**") não entram na comparação.
 */
export const buscarAlunoNaFederacao = (busca: { telefone: string; cpf: string }) =>
  resolver<Aluno | null>({
    endpoint: "/alunos/duplicado",
    params: { telefone: soDigitos(busca.telefone), cpf: soDigitos(busca.cpf) },
    mock: () => {
      const telefone = soDigitos(busca.telefone);
      const cpf = soDigitos(busca.cpf);
      return (
        mock.alunos.find(
          (a) =>
            (telefone.length >= 10 && soDigitos(a.telefone) === telefone) ||
            (cpf.length === 11 && a.cpf !== null && soDigitos(a.cpf) === cpf),
        ) ?? null
      );
    },
  });

/** Cria o aluno já vinculado à escola atual, sem contrato. */
export const criarAluno = (dados: NovoAluno) =>
  resolver<Aluno>({
    endpoint: "/alunos",
    method: "POST",
    body: dados,
    mock: () => {
      const aluno: Aluno = {
        id: `alu-${Date.now().toString(36)}`,
        nome: dados.nome,
        dataNascimento: dados.dataNascimento,
        genero: "Não declarado",
        cpf: dados.cpf || null,
        telefone: dados.telefone,
        email: null,
        status: "inativo",
        verificado: false,
        alunoDesde: new Date().toISOString().slice(0, 10),
        escolaIds: [dados.convite?.escolaId ?? mock.escolaAtualId],
        ...(dados.convite ? { conferir: true } : {}),
        modalidadeIds: dados.modalidadeId ? [dados.modalidadeId] : [],
        turmaIds: [],
        contratoAtivoId: null,
        valorEmAtraso: 0,
        creditos: 0,
        graduacoes: [],
        observacoes: "",
        ...(dados.responsavel ? { responsavel: dados.responsavel } : {}),
      };
      mock.alunos.push(aluno);
      return aluno;
    },
  });

/** Vincula um aluno que já existe na federação à escola atual. */
export const vincularAlunoAEscolaAtual = (alunoId: string) =>
  resolver<Aluno>({
    endpoint: `/alunos/${alunoId}/vinculos`,
    method: "POST",
    mock: () => {
      const aluno = porId(mock.alunos, alunoId, "alunos");
      if (!aluno.escolaIds.includes(mock.escolaAtualId)) aluno.escolaIds.push(mock.escolaAtualId);
      return aluno;
    },
  });

/** Coloca o aluno em aula experimental. */
export const marcarAulaExperimental = (alunoId: string) =>
  resolver<Aluno>({
    endpoint: `/alunos/${alunoId}/experimental`,
    method: "POST",
    mock: () => {
      const aluno = porId(mock.alunos, alunoId, "alunos");
      aluno.status = "experimental";
      return aluno;
    },
  });

/**
 * Registra uma graduação no histórico do aluno (ALUNOS-13). Devolve o aluno atualizado.
 * Quem confere a regra do nível menor que o atual é a tela/ação, antes de chamar aqui.
 */
export const registrarGraduacao = (alunoId: string, graduacao: Graduacao) =>
  resolver<Aluno>({
    endpoint: `/alunos/${alunoId}/graduacoes`,
    method: "POST",
    body: graduacao,
    mock: () => {
      const aluno = porId(mock.alunos, alunoId, "alunos");
      aluno.graduacoes.push({ ...graduacao });
      return aluno;
    },
  });

/**
 * Atualiza os dados cadastrais do aluno (ALUNOS-04). Devolve o aluno atualizado.
 * Campo ausente fica como está; `null` em responsavel, endereco ou contatoEmergencia remove o dado.
 */
export const atualizarAluno = (alunoId: string, dados: AtualizacaoAluno) =>
  resolver<Aluno>({
    endpoint: `/alunos/${alunoId}`,
    method: "PATCH",
    body: dados,
    mock: () => {
      const aluno = porId(mock.alunos, alunoId, "alunos");
      const { responsavel, endereco, contatoEmergencia, ...simples } = dados;
      Object.assign(aluno, simples);

      // `null` remove o bloco; objeto substitui; ausente não mexe.
      const aplicar = <K extends "responsavel" | "endereco" | "contatoEmergencia">(chave: K, valor: Aluno[K] | null | undefined) => {
        if (valor === null) delete aluno[chave];
        else if (valor !== undefined) aluno[chave] = valor;
      };
      aplicar("responsavel", responsavel);
      aplicar("endereco", endereco);
      aplicar("contatoEmergencia", contatoEmergencia);
      return aluno;
    },
  });

/**
 * Endereço a partir do CEP (só números). No modo API, o backend consulta o serviço de CEP;
 * no mock, vem de uma tabela pequena com CEPs de exemplo. CEP desconhecido: ApiError 404.
 */
export const buscarEnderecoPorCep = (cep: string) =>
  resolver<EnderecoPorCep>({
    endpoint: `/cep/${soDigitos(cep)}`,
    mock: () => {
      const encontrado = mock.ceps.find((c) => c.cep === soDigitos(cep));
      if (!encontrado) throw new ApiError("CEP não encontrado.", 404, `/cep/${cep}`);
      return encontrado;
    },
  });

/* ======================================================================
 * Turmas
 * ==================================================================== */

export interface FiltroTurmas {
  modalidadeId?: string;
  diaSemana?: DiaSemana;
  instrutorId?: string;
}

export const getTurmas = (filtro: FiltroTurmas = {}) =>
  resolver<Turma[]>({
    endpoint: "/turmas",
    params: { ...filtro },
    mock: () => {
      // Turma de modalidade desativada na escola some da grade e do Início (ADMIN-04).
      const desativadas = modalidadesDesativadasNoMock();
      return mock.turmas
        .filter((t) => !t.inativa && (t.escolaId ?? mock.ESCOLA_PADRAO) === mock.escolaAtualId)
        .filter(
          (t) =>
            !desativadas.has(t.modalidadeId) &&
            (!filtro.modalidadeId || t.modalidadeId === filtro.modalidadeId) &&
            (filtro.diaSemana === undefined || t.diaSemana === filtro.diaSemana) &&
            (!filtro.instrutorId || t.instrutorId === filtro.instrutorId),
        )
        .sort((a, b) => a.diaSemana - b.diaSemana || a.horario.localeCompare(b.horario));
    },
  });

export const getTurma = (id: string) =>
  resolver<Turma>({ endpoint: `/turmas/${id}`, mock: () => porId(mock.turmas, id, "turmas") });

export const getSalas = () => resolver<Sala[]>({ endpoint: "/salas", mock: mock.salas });

/** Cria (sem id) ou edita uma turma. */
export const salvarTurma = (dados: Omit<Turma, "id" | "ocupacao" | "listaEspera"> & { id?: string }) =>
  resolver<Turma>({
    endpoint: dados.id ? `/turmas/${dados.id}` : "/turmas",
    method: dados.id ? "PUT" : "POST",
    body: dados,
    mock: () => {
      if (dados.id) return Object.assign(porId(mock.turmas, dados.id, "turmas"), dados);
      const turma: Turma = { ...dados, id: `tur-${Date.now().toString(36)}`, ocupacao: 0, escolaId: mock.escolaAtualId };
      mock.turmas.push(turma);
      return turma;
    },
  });

/** Desativa a turma, levando os alunos para `destinoId` quando houver alunos. */
export const desativarTurma = (turmaId: string, destinoId: string | null) =>
  resolver<Turma>({
    endpoint: `/turmas/${turmaId}/desativar`,
    method: "POST",
    body: { destinoId },
    mock: () => {
      const turma = porId(mock.turmas, turmaId, "turmas");
      const alunos = mock.alunos.filter((a) => a.turmaIds.includes(turmaId));
      if (alunos.length > 0) {
        if (!destinoId) throw new ApiError("Escolha a turma para onde os alunos vão.", 422, `/turmas/${turmaId}`);
        const destino = porId(mock.turmas, destinoId, "turmas");
        for (const a of alunos) {
          a.turmaIds = a.turmaIds.filter((id) => id !== turmaId);
          if (!a.turmaIds.includes(destinoId)) {
            a.turmaIds.push(destinoId);
            destino.ocupacao += 1;
          }
        }
      }
      turma.ocupacao = 0;
      turma.inativa = true;
      return turma;
    },
  });

/** Coloca o aluno na turma. Turma lotada devolve 409. */
export const matricularNaTurma = (turmaId: string, alunoId: string) =>
  resolver<Turma>({
    endpoint: `/turmas/${turmaId}/alunos`,
    method: "POST",
    body: { alunoId },
    mock: () => {
      const turma = porId(mock.turmas, turmaId, "turmas");
      const aluno = porId(mock.alunos, alunoId, "alunos");
      if (aluno.turmaIds.includes(turmaId)) return turma;
      if (turma.ocupacao >= turma.capacidade) throw new ApiError("Turma lotada.", 409, `/turmas/${turmaId}`);
      aluno.turmaIds.push(turmaId);
      turma.ocupacao += 1;
      turma.listaEspera = turma.listaEspera?.filter((id) => id !== alunoId);
      return turma;
    },
  });

export const removerDaTurma = (turmaId: string, alunoId: string) =>
  resolver<Turma>({
    endpoint: `/turmas/${turmaId}/alunos/${alunoId}`,
    method: "DELETE",
    mock: () => {
      const turma = porId(mock.turmas, turmaId, "turmas");
      const aluno = porId(mock.alunos, alunoId, "alunos");
      if (aluno.turmaIds.includes(turmaId)) {
        aluno.turmaIds = aluno.turmaIds.filter((id) => id !== turmaId);
        turma.ocupacao = Math.max(0, turma.ocupacao - 1);
      }
      turma.listaEspera = turma.listaEspera?.filter((id) => id !== alunoId);
      return turma;
    },
  });

export const entrarNaListaDeEspera = (turmaId: string, alunoId: string) =>
  resolver<Turma>({
    endpoint: `/turmas/${turmaId}/espera`,
    method: "POST",
    body: { alunoId },
    mock: () => {
      const turma = porId(mock.turmas, turmaId, "turmas");
      turma.listaEspera = [...new Set([...(turma.listaEspera ?? []), alunoId])];
      return turma;
    },
  });

/* ======================================================================
 * Chamadas
 * ==================================================================== */

/** Datas que já ganharam chamadas de exemplo no mock. */
const datasComExemplo = new Set<string>();

/** Número fixo a partir de um texto, para o exemplo sair sempre igual. */
function sorteio(texto: string): number {
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 100;
}

/** "2026-10-08" menos 1 dia -> "2026-10-07" */
function diasAntes(data: string, dias: number): string {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - dias);
  return d.toISOString().slice(0, 10);
}

function criarChamada(turma: Turma, data: string) {
  if (mock.chamadas.some((c) => c.turmaId === turma.id && c.data === data)) return;
  const alunoIds = mock.alunos
    .filter((a) => a.turmaIds.includes(turma.id) && a.status !== "trancado" && a.status !== "inativo")
    // Quem está em atraso vem pouco: dá exemplos para o relatório de faltantes.
    .filter((a) => sorteio(`${a.id}${data}`) < (a.status === "atraso" ? 20 : 80))
    .map((a) => a.id);
  // Uma aula em cada dez é dada por um substituto.
  const substituto =
    sorteio(`sub${turma.id}${data}`) < 10
      ? mock.instrutores.find((i) => i.id !== turma.instrutorId && i.modalidadeIds.includes(turma.modalidadeId))
      : undefined;
  mock.chamadas.push({
    id: `cha-${data}-${turma.id}`,
    turmaId: turma.id,
    data,
    instrutorId: substituto?.id ?? turma.instrutorId,
    substituidoId: substituto ? turma.instrutorId : null,
    presentes: alunoIds.length,
    alunoIds,
  });
}

/**
 * Só no mock: presenças das últimas 4 semanas e, no dia consultado, as aulas da manhã
 * (antes do meio-dia), como se a escola já tivesse feito (BASE-03).
 */
function criarChamadasDeExemplo(data: string) {
  if (datasComExemplo.has(data)) return;
  datasComExemplo.add(data);
  for (let i = 0; i <= 28; i++) {
    const dia = diasAntes(data, i);
    const semana = diaDaSemanaDaData(dia);
    for (const turma of mock.turmas) {
      if (turma.diaSemana !== semana || (i === 0 && turma.horario >= "12:00")) continue;
      criarChamada(turma, dia);
    }
  }
}

/** Chamadas salvas numa data (AAAA-MM-DD). */
export const getChamadasDoDia = (data: string) =>
  resolver<RegistroChamada[]>({
    endpoint: "/chamadas",
    params: { data },
    mock: () => {
      criarChamadasDeExemplo(data);
      return mock.chamadas.filter((c) => c.data === data);
    },
  });

/** Chamadas de um período (AAAA-MM-DD, incluindo as pontas). */
export const getChamadas = (de: string, ate: string) =>
  resolver<RegistroChamada[]>({
    endpoint: "/chamadas",
    params: { de, ate },
    mock: () => {
      criarChamadasDeExemplo(ate);
      return mock.chamadas.filter((c) => c.data >= de && c.data <= ate);
    },
  });

/** Salva (ou corrige) a chamada de uma turma numa data. Usada pela tela de chamada (TURMAS-05). */
export const salvarChamada = (registro: Omit<RegistroChamada, "id">) =>
  resolver<RegistroChamada>({
    endpoint: "/chamadas",
    method: "POST",
    body: registro,
    mock: () => {
      const existente = mock.chamadas.find((c) => c.turmaId === registro.turmaId && c.data === registro.data);
      if (existente) return Object.assign(existente, registro);
      const nova = { id: `cha-${registro.data}-${registro.turmaId}`, ...registro };
      mock.chamadas.push(nova);
      return nova;
    },
  });

/* ======================================================================
 * Contratos
 * ==================================================================== */

export const getContratos = (alunoId?: string) =>
  resolver<Contrato[]>({
    endpoint: "/contratos",
    params: { alunoId },
    mock: () => mock.contratos.filter((c) => !alunoId || c.alunoId === alunoId),
  });

export const getContrato = (id: string) =>
  resolver<Contrato>({ endpoint: `/contratos/${id}`, mock: () => porId(mock.contratos, id, "contratos") });

/* ======================================================================
 * Financeiro
 * ==================================================================== */

export interface FiltroParcelas {
  alunoId?: string;
  situacao?: SituacaoParcela;
  /** AAAA-MM-DD */
  de?: string;
  ate?: string;
}

export const getParcelas = (filtro: FiltroParcelas = {}) =>
  resolver<Parcela[]>({
    endpoint: "/parcelas",
    params: { ...filtro },
    mock: () =>
      mock.parcelas
        .filter(
          (p) =>
            daEscolaAtual(p.alunoId) &&
            (!filtro.alunoId || p.alunoId === filtro.alunoId) &&
            (!filtro.situacao || p.situacao === filtro.situacao) &&
            (!filtro.de || p.vencimento >= filtro.de) &&
            (!filtro.ate || p.vencimento <= filtro.ate),
        )
        .sort((a, b) => a.vencimento.localeCompare(b.vencimento)),
  });

/** "Hoje" do financeiro. No mock é a data de referência dos dados; no backend, a data do servidor. */
export const getDataDeReferencia = () =>
  resolver<string>({ endpoint: "/financeiro/hoje", mock: mock.DATA_REFERENCIA });

function daEscolaAtual(alunoId: string | null): boolean {
  return !alunoId || (mock.alunos.find((a) => a.id === alunoId)?.escolaIds.includes(mock.escolaAtualId) ?? false);
}

/** Caixa do dia: os lançamentos de base mais os pagamentos lançados no Octa. */
function caixaComPagamentos(): Caixa {
  const caixa = structuredClone(mock.caixaDoDia);
  // Os lançamentos de base do mock são da escola padrão.
  if (mock.escolaAtualId !== mock.ESCOLA_PADRAO) caixa.lancamentos = [];
  for (const p of mock.pagamentos.filter((x) => x.data === caixa.data && daEscolaAtual(x.alunoId))) {
    let linha = caixa.lancamentos.find((l) => l.formaPagamento === p.formaPagamento);
    if (!linha) {
      linha = { formaPagamento: p.formaPagamento, quantidade: 0, valor: 0, baixaAutomatica: p.formaPagamento === "pix" || p.formaPagamento === "cartao_recorrente" };
      caixa.lancamentos.push(linha);
    }
    linha.quantidade += 1;
    linha.valor += p.valor;
  }
  return caixa;
}

export const getCaixaDoDia = () => resolver<Caixa>({ endpoint: "/caixa/hoje", mock: caixaComPagamentos });

export const getPagamentos = () => resolver<Pagamento[]>({ endpoint: "/pagamentos", mock: () => [...mock.pagamentos].reverse() });

/** Turmas da escola escolhida. */
function turmasDaEscola() {
  return mock.turmas.filter((t) => (t.escolaId ?? mock.ESCOLA_PADRAO) === mock.escolaAtualId);
}

/** Recalcula o atraso do aluno depois de mexer nas parcelas dele. */
function atualizarSituacaoDoAluno(alunoId: string) {
  const aluno = porId(mock.alunos, alunoId, "alunos");
  aluno.valorEmAtraso = mock.parcelas
    .filter((p) => p.alunoId === alunoId && p.situacao === "atrasada")
    .reduce((s, p) => s + p.valor, 0);
  if (aluno.status === "em_dia" || aluno.status === "atraso") aluno.status = aluno.valorEmAtraso > 0 ? "atraso" : "em_dia";
}

function exigirCaixaAberto() {
  if (mock.caixaDoDia.status === "fechado") {
    throw new ApiError("O caixa do dia está fechado. Só o Dono pode reabrir.", 409, "/pagamentos");
  }
}

export interface NovoPagamento {
  parcelaId: string | null;
  /** Só para venda avulsa. */
  descricao?: string;
  formaPagamento: FormaPagamento;
  valor: number;
  /** Dia em que o aluno pagou; sem valor, é o dia do caixa. */
  pagoEm?: string;
}

/** Lança um pagamento no caixa do dia e, se houver parcela, marca como paga. */
export const lancarPagamento = (dados: NovoPagamento) =>
  resolver<Pagamento>({
    endpoint: "/pagamentos",
    method: "POST",
    body: dados,
    mock: () => {
      exigirCaixaAberto();
      if (!(dados.valor > 0)) throw new ApiError("Informe um valor maior que zero.", 422, "/pagamentos");
      const parcela = dados.parcelaId ? porId(mock.parcelas, dados.parcelaId, "parcelas") : null;
      if (parcela && (parcela.situacao === "paga" || parcela.situacao === "cancelada")) {
        throw new ApiError("Essa parcela não está em aberto.", 409, "/pagamentos");
      }
      const pagamento: Pagamento = {
        id: `pag-${Date.now().toString(36)}-${mock.pagamentos.length}`,
        parcelaId: parcela?.id ?? null,
        alunoId: parcela?.alunoId ?? null,
        descricao: parcela?.descricao ?? (dados.descricao?.trim() || "Venda avulsa"),
        formaPagamento: dados.formaPagamento,
        valor: dados.valor,
        data: mock.caixaDoDia.data,
      };
      mock.pagamentos.push(pagamento);
      if (parcela) {
        parcela.situacao = "paga";
        parcela.pagaEm = dados.pagoEm || pagamento.data;
        parcela.formaPagamento = dados.formaPagamento;
        atualizarSituacaoDoAluno(parcela.alunoId);
      }
      return pagamento;
    },
  });

/** Desfaz um lançamento enquanto o caixa do dia está aberto. */
export const desfazerPagamento = (id: string) =>
  resolver<Pagamento>({
    endpoint: `/pagamentos/${id}`,
    method: "DELETE",
    mock: () => {
      exigirCaixaAberto();
      const pagamento = porId(mock.pagamentos, id, "pagamentos");
      mock.pagamentos.splice(mock.pagamentos.indexOf(pagamento), 1);
      if (pagamento.parcelaId) {
        const parcela = porId(mock.parcelas, pagamento.parcelaId, "parcelas");
        parcela.situacao = parcela.vencimento < mock.DATA_REFERENCIA ? "atrasada" : "a_vencer";
        parcela.pagaEm = null;
        atualizarSituacaoDoAluno(parcela.alunoId);
      }
      return pagamento;
    },
  });

export const getAulasPorInstrutor = (de?: string, ate?: string) =>
  resolver<AulasPorInstrutor[]>({
    endpoint: "/relatorios/aulas-por-instrutor",
    params: { de, ate },
    mock: mock.aulasPorInstrutor,
  });

/* ======================================================================
 * CRM
 * ==================================================================== */

export const getEtapasFunil = () =>
  resolver<{ id: EtapaFunil; nome: string }[]>({ endpoint: "/crm/etapas", mock: mock.etapasFunil });

export const getMotivosPerda = () => resolver<string[]>({ endpoint: "/crm/motivos-perda", mock: mock.motivosPerda });

export const getLeads = (etapa?: EtapaFunil) =>
  resolver<Lead[]>({
    endpoint: "/crm/leads",
    params: { etapa },
    mock: () => mock.leads.filter((l) => !etapa || l.etapa === etapa),
  });

/* ======================================================================
 * Início, feed e itinerâncias
 * ==================================================================== */

/**
 * Indicadores do Início (INICIO-02) para uma data (AAAA-MM-DD, no fuso da escola).
 * No mock, a presença de hoje sai das chamadas da data e dos matriculados nas turmas do dia,
 * para bater com o bloco "Aulas de hoje"; o resto vem fixo do mockData.
 */
export const getIndicadoresInicio = (data: string) =>
  resolver<IndicadoresInicio>({
    endpoint: "/inicio/indicadores",
    params: { data },
    mock: () => {
      criarChamadasDeExemplo(data);
      const dia = diaDaSemanaDaData(data);
      const daEscola = mock.alunos.filter((a) => a.escolaIds.includes(mock.escolaAtualId));
      const atrasados = daEscola.filter((a) => a.valorEmAtraso > 0);
      const atraso = {
        valorEmAtraso: atrasados.reduce((soma, a) => soma + a.valorEmAtraso, 0),
        alunosEmAtraso: atrasados.length,
      };
      const base =
        mock.escolaAtualId === mock.ESCOLA_PADRAO
          ? mock.indicadoresInicio
          : {
              ...mock.indicadoresInicio,
              matriculasAtivas: daEscola.filter((a) => a.status === "em_dia" || a.status === "atraso").length,
              novasMatriculasMes: 0,
              trancadas: daEscola.filter((a) => a.status === "trancado").length,
              recebidoMes: 0,
              previstoMes: 0,
              leadsNovos: 0,
            };
      return {
        ...base,
        ...atraso,
        presencaHoje: mock.chamadas
          .filter((c) => c.data === data && turmasDaEscola().some((t) => t.id === c.turmaId))
          .reduce((soma, c) => soma + c.presentes, 0),
        capacidadeHoje: turmasDaEscola()
          .filter((t) => t.diaSemana === dia)
          .reduce((soma, t) => soma + t.ocupacao, 0),
      };
    },
  });

export const getFeed = () =>
  resolver<PublicacaoFeed[]>({
    endpoint: "/feed",
    mock: () => {
      const hoje = new Date().toISOString().slice(0, 10);
      return mock.feed.filter((p) => p.ativo !== false && (p.publicarEm ?? "") <= hoje).sort((a, b) => a.data.localeCompare(b.data));
    },
  });

export const getItinerancias = () => resolver<Itinerancia[]>({ endpoint: "/itinerancias", mock: mock.itinerancias });

/* ======================================================================
 * Comunicação
 * ==================================================================== */

export const getContatos = (alunoId: string) =>
  resolver<Contato[]>({
    endpoint: `/alunos/${alunoId}/contatos`,
    mock: () => mock.contatos.filter((c) => c.alunoId === alunoId).sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id)),
  });

export const registrarContato = (dados: Pick<Contato, "alunoId" | "tipo" | "texto">) =>
  resolver<Contato>({
    endpoint: `/alunos/${dados.alunoId}/contatos`,
    method: "POST",
    body: dados,
    mock: () => {
      porId(mock.alunos, dados.alunoId, "alunos");
      const contato: Contato = {
        ...dados,
        id: `cto-${Date.now().toString(36)}`,
        data: new Date().toISOString().slice(0, 10),
        porId: mock.usuarioAtualId,
      };
      mock.contatos.push(contato);
      return contato;
    },
  });

export const getTemplates = () => resolver<TemplateMensagem[]>({ endpoint: "/templates", mock: mock.templates });

/* ======================================================================
 * Fechamento de caixa
 * ==================================================================== */

export const getFechamentos = () =>
  resolver<FechamentoCaixa[]>({
    endpoint: "/caixa/fechamentos",
    mock: () => [...mock.fechamentos].sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id)),
  });

export const fecharCaixa = (dados: { dinheiroContado: number; justificativa: string; por: string }) =>
  resolver<FechamentoCaixa>({
    endpoint: "/caixa/hoje/fechar",
    method: "POST",
    body: dados,
    mock: () => {
      exigirCaixaAberto();
      const caixa = caixaComPagamentos();
      const esperado = caixa.lancamentos.find((l) => l.formaPagamento === "dinheiro")?.valor ?? 0;
      const diferenca = Math.round((dados.dinheiroContado - esperado) * 100) / 100;
      const justificativa = dados.justificativa.trim() || null;
      if (!(dados.dinheiroContado >= 0)) throw new ApiError("Digite o dinheiro contado.", 422, "/caixa");
      if (diferenca !== 0 && !justificativa) throw new ApiError("Explique a diferença.", 422, "/caixa");
      const fechamento: FechamentoCaixa = {
        id: `fec-${Date.now().toString(36)}`,
        data: caixa.data,
        total: caixa.lancamentos.reduce((s, l) => s + l.valor, 0),
        dinheiroContado: dados.dinheiroContado,
        diferenca,
        justificativa,
        fechadoPor: dados.por,
        reabertoPor: null,
      };
      mock.fechamentos.push(fechamento);
      Object.assign(mock.caixaDoDia, {
        status: "fechado",
        dinheiroContado: dados.dinheiroContado,
        justificativaDiferenca: justificativa,
        fechadoEm: new Date().toISOString(),
      });
      return fechamento;
    },
  });

export const reabrirCaixa = (por: string) =>
  resolver<Caixa>({
    endpoint: "/caixa/hoje/reabrir",
    method: "POST",
    body: { por },
    mock: () => {
      const ultimo = mock.fechamentos.filter((f) => f.data === mock.caixaDoDia.data && !f.reabertoPor).at(-1);
      if (ultimo) ultimo.reabertoPor = por;
      Object.assign(mock.caixaDoDia, { status: "aberto", dinheiroContado: null, justificativaDiferenca: null, fechadoEm: null });
      return mock.caixaDoDia;
    },
  });

/** Observações e documentos do aluno (aba Resumo). */
export const salvarNotasDoAluno = (alunoId: string, dados: { observacoes?: string; documento?: string }) =>
  resolver<Aluno>({
    endpoint: `/alunos/${alunoId}/notas`,
    method: "PATCH",
    body: dados,
    mock: () => {
      const aluno = porId(mock.alunos, alunoId, "alunos");
      if (dados.observacoes !== undefined) aluno.observacoes = dados.observacoes;
      if (dados.documento) aluno.documentos = [...(aluno.documentos ?? []), dados.documento];
      return aluno;
    },
  });

/* ======================================================================
 * Matrícula
 * ==================================================================== */

export interface NovoContrato {
  alunoId: string;
  planoId: string;
  modalidadeIds: string[];
  turmaIds: string[];
  diaVencimento: number;
  formaPagamento: FormaPagamento;
  cupom?: string;
}

/** Valor mensal com o cupom, ou o motivo da recusa. */
export const simularCupom = (codigo: string, planoId: string) =>
  resolver<ReturnType<typeof aplicarCupom>>({
    endpoint: "/cupons/simular",
    params: { codigo, planoId },
    mock: () => aplicarCupom(cupomPorCodigo(codigo), planoId, porId(mock.planos, planoId, "planos").valorMensal, mock.DATA_REFERENCIA),
  });

const cupomPorCodigo = (codigo: string) => mock.cupons.find((c) => c.codigo.toUpperCase() === codigo.trim().toUpperCase());

const rotuloDoMes = (data: string) =>
  `Mensalidade ${["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][Number(data.slice(5, 7)) - 1]}/${data.slice(2, 4)}`;

function criarParcelas(contrato: Contrato, datas: string[]) {
  datas.forEach((vencimento) => {
    mock.parcelas.push({
      id: `par-${contrato.id}-${vencimento}`,
      contratoId: contrato.id,
      alunoId: contrato.alunoId,
      descricao: rotuloDoMes(vencimento),
      vencimento,
      valor: contrato.valorMensal,
      situacao: "a_vencer",
      formaPagamento: contrato.formaPagamento,
      pagaEm: null,
    });
  });
}

/** Cria o contrato, as parcelas e coloca o aluno nas turmas (ALUNOS-08). */
export const criarContrato = (dados: NovoContrato) =>
  resolver<Contrato>({
    endpoint: "/contratos",
    method: "POST",
    body: dados,
    mock: () => {
      const aluno = porId(mock.alunos, dados.alunoId, "alunos");
      const plano = porId(mock.planos, dados.planoId, "planos");
      const erro = (m: string) => new ApiError(m, 422, "/contratos");
      if (mock.contratos.some((c) => c.alunoId === aluno.id && c.status !== "encerrado")) throw erro("O aluno já tem contrato.");
      if (!dados.modalidadeIds.length || dados.modalidadeIds.length > plano.quantidadeModalidades) {
        throw erro("Confira as modalidades escolhidas.");
      }
      const turmas = dados.turmaIds.map((id) => porId(mock.turmas, id, "turmas"));
      if (turmas.some((t) => t.ocupacao >= t.capacidade && !aluno.turmaIds.includes(t.id))) throw erro("Uma das turmas lotou.");

      const hoje = mock.DATA_REFERENCIA;
      const datas = vencimentos(hoje, dados.diaVencimento, MENSALIDADES[plano.vigencia]);
      let valorMensal = plano.valorMensal;
      if (dados.cupom?.trim()) {
        const cupom = cupomPorCodigo(dados.cupom);
        const r = aplicarCupom(cupom, plano.id, valorMensal, hoje);
        if (!r.ok) throw erro(r.mensagem);
        valorMensal = r.valor;
        cupom!.usos += 1;
      }
      const contrato: Contrato = {
        id: `ctr-${Date.now().toString(36)}`,
        numero: `${hoje.slice(0, 4)}-${String(mock.contratos.length + 100).padStart(4, "0")}`,
        alunoId: aluno.id,
        planoId: plano.id,
        modalidadeIds: dados.modalidadeIds,
        valorMensal,
        diaVencimento: dados.diaVencimento,
        inicio: hoje,
        fim: plano.vigencia === "mensal" ? null : datas[datas.length - 1],
        status: "ativo",
        formaPagamento: dados.formaPagamento,
        versoes: [{ versao: 1, data: hoje, descricao: "Contrato inicial", planoId: plano.id, valorMensal }],
      };
      mock.contratos.push(contrato);
      criarParcelas(contrato, datas);

      for (const t of turmas) if (!aluno.turmaIds.includes(t.id)) t.ocupacao += 1;
      for (const id of aluno.turmaIds.filter((x) => !dados.turmaIds.includes(x))) {
        const antiga = mock.turmas.find((t) => t.id === id);
        if (antiga) antiga.ocupacao = Math.max(0, antiga.ocupacao - 1);
      }
      Object.assign(aluno, {
        turmaIds: dados.turmaIds,
        modalidadeIds: dados.modalidadeIds,
        contratoAtivoId: contrato.id,
        status: "em_dia",
        encerramento: undefined,
      });
      return contrato;
    },
  });

/* ======================================================================
 * Troca de plano
 * ==================================================================== */

export interface TrocaDePlano {
  alunoId: string;
  planoId: string;
  modalidadeIds: string[];
  turmaIds: string[];
  cobrarEm: "parcela" | "pix";
}

/** O que havia antes da última troca de cada contrato, para o "Desfazer". */
const antesDaTroca = new Map<string, () => void>();

function contratoVigente(alunoId: string) {
  const contrato = mock.contratos.find((c) => c.alunoId === alunoId && c.status !== "encerrado");
  if (!contrato) throw new ApiError("O aluno não tem contrato.", 409, "/contratos");
  return contrato;
}

export const trocarPlano = (dados: TrocaDePlano) =>
  resolver<{ contratoId: string; diferenca: number; parcelaPixId: string | null }>({
    endpoint: "/contratos/trocar-plano",
    method: "POST",
    body: dados,
    mock: () => {
      const contrato = contratoVigente(dados.alunoId);
      const aluno = porId(mock.alunos, dados.alunoId, "alunos");
      const plano = porId(mock.planos, dados.planoId, "planos");
      if (contrato.status !== "ativo") throw new ApiError("Reative o contrato antes de trocar o plano.", 409, "/contratos");
      if (!dados.modalidadeIds.length || dados.modalidadeIds.length > plano.quantidadeModalidades) {
        throw new ApiError("Confira as modalidades escolhidas.", 422, "/contratos");
      }
      const lotada = dados.turmaIds.some((id) => {
        const t = porId(mock.turmas, id, "turmas");
        return !aluno.turmaIds.includes(id) && t.ocupacao >= t.capacidade;
      });
      if (lotada) throw new ApiError("Uma das turmas lotou.", 422, "/contratos");
      const hoje = mock.DATA_REFERENCIA;
      const futuras = mock.parcelas
        .filter((p) => p.contratoId === contrato.id && p.situacao === "a_vencer")
        .sort((a, b) => a.vencimento.localeCompare(b.vencimento));
      const proxima = futuras[0]?.vencimento ?? vencimentos(hoje, contrato.diaVencimento, 1)[0];
      const diferenca = proporcional(contrato.valorMensal, plano.valorMensal, diasAte(hoje, proxima));

      const copiaContrato = structuredClone(contrato);
      const copiaAluno = structuredClone(aluno);
      const valores = futuras.map((p) => [p, p.valor] as const);
      const vagas = mock.turmas.map((t) => [t, t.ocupacao] as const);

      for (const p of futuras) p.valor = plano.valorMensal;
      let parcelaPixId: string | null = null;
      if (diferenca < 0) aluno.creditos = Math.round((aluno.creditos - diferenca) * 100) / 100;
      else if (diferenca > 0 && dados.cobrarEm === "parcela" && futuras[0]) {
        futuras[0].valor = Math.round((futuras[0].valor + diferenca) * 100) / 100;
      } else if (diferenca > 0) {
        parcelaPixId = `par-dif-${Date.now().toString(36)}`;
        mock.parcelas.push({
          id: parcelaPixId,
          contratoId: contrato.id,
          alunoId: aluno.id,
          descricao: "Diferença da troca de plano",
          vencimento: hoje,
          valor: diferenca,
          situacao: "a_vencer",
          formaPagamento: "pix",
          pagaEm: null,
        });
      }

      Object.assign(contrato, {
        planoId: plano.id,
        valorMensal: plano.valorMensal,
        modalidadeIds: dados.modalidadeIds,
        versoes: [
          ...contrato.versoes,
          { versao: contrato.versoes.length + 1, data: hoje, descricao: "Troca de plano", planoId: plano.id, valorMensal: plano.valorMensal },
        ],
      });
      // Só ficam turmas das modalidades do plano novo, e sem passar da capacidade.
      const novas = dados.turmaIds.map((id) => porId(mock.turmas, id, "turmas")).filter((t) => dados.modalidadeIds.includes(t.modalidadeId));
      for (const t of mock.turmas) {
        const estava = copiaAluno.turmaIds.includes(t.id);
        const fica = novas.includes(t);
        if (estava && !fica) t.ocupacao = Math.max(0, t.ocupacao - 1);
        if (!estava && fica) t.ocupacao += 1;
      }
      aluno.turmaIds = novas.map((t) => t.id);
      aluno.modalidadeIds = dados.modalidadeIds;

      antesDaTroca.set(contrato.id, () => {
        if (parcelaPixId) {
          const i = mock.parcelas.findIndex((p) => p.id === parcelaPixId);
          if (mock.parcelas[i]?.situacao === "paga") throw new ApiError("A diferença já foi paga.", 409, "/contratos");
          mock.parcelas.splice(i, 1);
        }
        Object.assign(contrato, copiaContrato);
        Object.assign(aluno, copiaAluno);
        for (const [p, valor] of valores) if (p.situacao !== "paga") p.valor = valor;
        for (const [t, ocupacao] of vagas) t.ocupacao = ocupacao;
      });
      return { contratoId: contrato.id, diferenca, parcelaPixId };
    },
  });

export const desfazerTroca = (contratoId: string) =>
  resolver<null>({
    endpoint: `/contratos/${contratoId}/trocar-plano`,
    method: "DELETE",
    mock: () => {
      const desfazer = antesDaTroca.get(contratoId);
      if (!desfazer) throw new ApiError("Não há troca para desfazer.", 409, "/contratos");
      desfazer();
      antesDaTroca.delete(contratoId);
      return null;
    },
  });

/* ======================================================================
 * Trancar, reativar e encerrar
 * ==================================================================== */

export type AcaoContrato =
  | { tipo: "trancar"; motivo: string; inicio: string; fim: string }
  | { tipo: "reativar"; aPartirDe: string }
  | { tipo: "encerrar"; motivo: string };

/** Parcelas canceladas pelo trancamento, para voltarem na reativação. */
const canceladasNoTrancamento = new Map<string, string[]>();

export const mudarContrato = (alunoId: string, acao: AcaoContrato) =>
  resolver<Contrato>({
    endpoint: `/alunos/${alunoId}/contrato/${acao.tipo}`,
    method: "POST",
    body: acao,
    mock: () => {
      const contrato = contratoVigente(alunoId);
      const aluno = porId(mock.alunos, alunoId, "alunos");
      const hoje = mock.DATA_REFERENCIA;
      const erro = (m: string) => new ApiError(m, 422, "/contratos");
      const futuras = mock.parcelas.filter((p) => p.contratoId === contrato.id && p.situacao === "a_vencer");
      const registrar = (descricao: string) =>
        contrato.versoes.push({
          versao: contrato.versoes.length + 1,
          data: hoje,
          descricao,
          planoId: contrato.planoId,
          valorMensal: contrato.valorMensal,
        });

      if (acao.tipo === "trancar") {
        if (contrato.status !== "ativo") throw erro("O contrato não está ativo.");
        if (!acao.motivo.trim()) throw erro("Informe o motivo.");
        if (!acao.inicio || !acao.fim || acao.fim < acao.inicio) throw erro("Confira as datas.");
        const noPeriodo = futuras.filter((p) => p.vencimento >= acao.inicio && p.vencimento <= acao.fim);
        for (const p of noPeriodo) p.situacao = "cancelada";
        canceladasNoTrancamento.set(contrato.id, noPeriodo.map((p) => p.id));
        contrato.status = "trancado";
        aluno.status = "trancado";
        aluno.trancamento = { inicio: acao.inicio, fim: acao.fim };
        registrar(`Trancado: ${acao.motivo.trim()}`);
      } else if (acao.tipo === "reativar") {
        if (contrato.status !== "trancado") throw erro("O contrato não está trancado.");
        if (!acao.aPartirDe) throw erro("Escolha a data.");
        const voltam = canceladasNoTrancamento.get(contrato.id) ?? [];
        for (const p of mock.parcelas) if (voltam.includes(p.id) && p.vencimento >= acao.aPartirDe) p.situacao = "a_vencer";
        contrato.status = "ativo";
        aluno.status = aluno.valorEmAtraso > 0 ? "atraso" : "em_dia";
        aluno.trancamento = undefined;
        registrar("Reativado");
      } else {
        if (!acao.motivo) throw erro("Escolha o motivo.");
        for (const p of futuras) p.situacao = "cancelada";
        for (const t of mock.turmas) if (aluno.turmaIds.includes(t.id)) t.ocupacao = Math.max(0, t.ocupacao - 1);
        contrato.status = "encerrado";
        contrato.fim = hoje;
        Object.assign(aluno, {
          status: "inativo",
          turmaIds: [],
          contratoAtivoId: null,
          trancamento: undefined,
          encerramento: { motivo: acao.motivo, data: hoje },
        });
        registrar(`Encerrado: ${acao.motivo}`);
      }
      return contrato;
    },
  });

/** Crédito que a escola concede ao aluno (ALUNOS-12). */
export const concederCredito = (alunoId: string, valor: number) =>
  resolver<Aluno>({
    endpoint: `/alunos/${alunoId}/creditos`,
    method: "POST",
    body: { valor },
    mock: () => {
      if (!(valor > 0)) throw new ApiError("Informe um valor maior que zero.", 422, "/creditos");
      const aluno = porId(mock.alunos, alunoId, "alunos");
      aluno.creditos = Math.round((aluno.creditos + valor) * 100) / 100;
      return aluno;
    },
  });

export const getVendasDoAluno = (alunoId: string) =>
  resolver<ItemDoAluno[]>({
    endpoint: `/alunos/${alunoId}/vendas`,
    mock: () => mock.vendas.filter((v) => v.alunoId === alunoId),
  });

export const getServicosDoAluno = (alunoId: string) =>
  resolver<ItemDoAluno[]>({
    endpoint: `/alunos/${alunoId}/servicos`,
    mock: () => mock.servicosContratados.filter((v) => v.alunoId === alunoId),
  });

/** A recepção conferiu o cadastro que veio pelo convite. */
export const marcarConferido = (alunoId: string) =>
  resolver<Aluno>({
    endpoint: `/alunos/${alunoId}/conferido`,
    method: "POST",
    mock: () => {
      const aluno = porId(mock.alunos, alunoId, "alunos");
      aluno.conferir = false;
      return aluno;
    },
  });

/* ======================================================================
 * Cadastros do Administrativo
 * ==================================================================== */

/** Onde cada cadastro mora no mock. */
const COLECOES: Record<string, () => ItemCadastro[]> = {
  feed: () => mock.feed as unknown as ItemCadastro[],

  metas: () => mock.metas as unknown as ItemCadastro[],

  cupons: () => mock.cupons as unknown as ItemCadastro[],

  servicos: () => mock.catalogoServicos as unknown as ItemCadastro[],

  usuarios: () => mock.usuarios as unknown as ItemCadastro[],

  motivos: () => mock.motivos as unknown as ItemCadastro[],

  salas: () => mock.salas as unknown as ItemCadastro[],

  planos: () => mock.planos as unknown as ItemCadastro[],
};

function colecao(nome: string): ItemCadastro[] {
  const lista = COLECOES[nome]?.();
  if (!lista) throw new ApiError("Cadastro desconhecido.", 404, `/${nome}`);
  return lista;
}

export const getCadastro = (nome: string) =>
  resolver<ItemCadastro[]>({ endpoint: `/cadastros/${nome}`, mock: () => structuredClone(colecao(nome)) });

export const salvarCadastro = (nome: string, dados: Record<string, unknown> & { id?: string }) =>
  resolver<ItemCadastro>({
    endpoint: `/cadastros/${nome}`,
    method: dados.id ? "PUT" : "POST",
    body: dados,
    mock: () => {
      const lista = colecao(nome);
      if (dados.id) return Object.assign(porId(lista, dados.id, nome), dados);
      const item: ItemCadastro = { ativo: true, ...CADASTROS[nome]?.padrao, ...dados, id: `${nome}-${Date.now().toString(36)}` };
      lista.push(item);
      return item;
    },
  });

export const alternarCadastro = (nome: string, id: string) =>
  resolver<ItemCadastro>({
    endpoint: `/cadastros/${nome}/${id}/ativo`,
    method: "PATCH",
    mock: () => {
      const item = porId(colecao(nome), id, nome);
      if (nome === "usuarios" && id === mock.usuarioAtualId) throw new ApiError("Você não pode desativar o próprio usuário.", 409, `/${nome}`);
      item.ativo = item.ativo === false;
      return item;
    },
  });

/* ---------- Métodos de pagamento (ADMIN-06) ---------- */

export const getFormasAceitas = () =>
  resolver<Record<FormaPagamento, boolean>>({ endpoint: "/formas-pagamento", mock: () => ({ ...mock.formasAceitas }) });

export const salvarFormaAceita = (forma: FormaPagamento, aceita: boolean) =>
  resolver<null>({
    endpoint: `/formas-pagamento/${forma}`,
    method: "PUT",
    body: { aceita },
    mock: () => {
      const outras = Object.entries(mock.formasAceitas).some(([f, ok]) => ok && f !== forma);
      if (!aceita && !outras) throw new ApiError("A escola precisa aceitar pelo menos uma forma.", 409, "/formas-pagamento");
      mock.formasAceitas[forma] = aceita;
      return null;
    },
  });

/* ---------- Modelos de texto (ADMIN-03 e ADMIN-12) ---------- */

export const getModelosContrato = () =>
  resolver<{ id: string; nome: string; texto: string }[]>({
    endpoint: "/modelos-contrato",
    mock: () => structuredClone(mock.modelosContrato),
  });

export const salvarModeloContrato = (id: string, texto: string) =>
  resolver<null>({
    endpoint: `/modelos-contrato/${id}`,
    method: "PUT",
    body: { texto },
    mock: () => {
      porId(mock.modelosContrato, id, "modelos-contrato").texto = texto;
      return null;
    },
  });

export const salvarTemplate = (id: string, texto: string) =>
  resolver<null>({
    endpoint: `/templates/${id}`,
    method: "PUT",
    body: { texto },
    mock: () => {
      porId(mock.templates, id, "templates").texto = texto;
      return null;
    },
  });

/** Muda a matriz de permissões (ADMIN-09). */
export const salvarPermissao = (perfil: PerfilAcesso, acao: Acao, permitido: boolean) =>
  resolver<null>({
    endpoint: `/permissoes/${perfil}/${acao}`,
    method: "PUT",
    body: { permitido },
    mock: () => {
      definirPermissao(perfil, acao, permitido);
      return null;
    },
  });

/** Registra no aluno um serviço do catálogo (ADMIN-10 / ALUNOS-14). */
export const contratarServico = (alunoId: string, servicoId: string) =>
  resolver<null>({
    endpoint: `/alunos/${alunoId}/servicos`,
    method: "POST",
    body: { servicoId },
    mock: () => {
      porId(mock.alunos, alunoId, "alunos");
      const servico = porId(mock.catalogoServicos, servicoId, "servicos");
      mock.servicosContratados.push({
        id: `srv-${Date.now().toString(36)}`,
        alunoId,
        descricao: servico.nome,
        data: mock.DATA_REFERENCIA,
        valor: servico.valor,
      });
      return null;
    },
  });

/** Remove uma publicação do feed (ADMIN-14). */
export const removerPublicacao = (id: string) =>
  resolver<null>({
    endpoint: `/feed/${id}`,
    method: "DELETE",
    mock: () => {
      mock.feed.splice(mock.feed.indexOf(porId(mock.feed, id, "feed")), 1);
      return null;
    },
  });

/* ---------- Dados da escola (CONFIG-01) ---------- */

export const salvarDadosDaEscola = (dados: Pick<Escola, "nome" | "cnpj" | "cep" | "endereco" | "cidade" | "uf" | "telefone" | "email">) =>
  resolver<Escola>({
    endpoint: "/escolas/atual",
    method: "PUT",
    body: dados,
    mock: () => {
      if (!dados.nome.trim()) throw new ApiError("Informe o nome da escola.", 422, "/escolas");
      return Object.assign(porId(mock.escolas, mock.escolaAtualId, "escolas"), dados);
    },
  });

/** Arquivos de exemplo da NextFit (CONFIG-03). */
export const getArquivosDeExemplo = () =>
  resolver<{ nome: string; conteudo: string }[]>({ endpoint: "/importacoes/exemplos", mock: mock.arquivosDeExemplo });

/* ======================================================================
 * Importação (CONFIG-03 a 07)
 * ==================================================================== */

export const PRAZO_DESFAZER_DIAS = 7;

type ChaveDeBusca = Pick<AlunoImportado, "chave" | "cpf" | "telefone" | "nome" | "nascimento">;

/** Quem da planilha já existe na federação. CPFs mascarados do mock não entram na comparação. */
function acharNaFederacao(a: ChaveDeBusca) {
  return mock.alunos.find(
    (x) =>
      (a.cpf.length === 11 && x.cpf !== null && soDigitos(x.cpf) === a.cpf) ||
      (a.telefone !== "" && soDigitos(x.telefone) === soDigitos(a.telefone) && (!a.nascimento || x.dataNascimento === a.nascimento)) ||
      (a.nascimento !== "" && x.dataNascimento === a.nascimento && semAcento(x.nome) === semAcento(a.nome)),
  );
}

export const conferirExistentes = (chaves: ChaveDeBusca[]) =>
  resolver<Record<string, "aqui" | "outra_escola">>({
    endpoint: "/importacoes/conferir",
    method: "POST",
    body: chaves,
    mock: () =>
      Object.fromEntries(
        chaves.flatMap((c) => {
          const achado = acharNaFederacao(c);
          return achado ? [[c.chave, achado.escolaIds.includes(mock.escolaAtualId) ? "aqui" : "outra_escola"]] : [];
        }),
      ),
  });

export const getLotes = () =>
  resolver<(LoteImportacao & { noPrazo: boolean })[]>({
    endpoint: "/importacoes",
    mock: () =>
      structuredClone(mock.lotes)
        .reverse()
        .map((l) => ({ ...l, noPrazo: Date.now() - Date.parse(l.data) <= PRAZO_DESFAZER_DIAS * 86_400_000 })),
  });

export const iniciarLote = (origem: "nextfit" | "generica", por: string) =>
  resolver<string>({
    endpoint: "/importacoes",
    method: "POST",
    body: { origem, por },
    mock: () => {
      const lote: LoteImportacao = {
        id: `lot-${Date.now().toString(36)}`,
        numero: mock.lotes.length + 1,
        data: new Date().toISOString().slice(0, 10),
        por,
        origem,
        quantidades: { alunos: 0, vinculos: 0, planos: 0, contratos: 0, parcelas: 0, ignorados: 0 },
        desfeito: false,
        criados: { alunos: [], vinculos: [], planos: [], contratos: [], parcelas: [] },
      };
      mock.lotes.push(lote);
      return lote.id;
    },
  });

/** Importa uma parte do lote. Ordem: aluno, plano, contrato, parcelas, graduação. */
export const importarNoLote = (loteId: string, alunos: AlunoImportado[], mapaPlanos: Record<string, string>) =>
  resolver<LoteImportacao["quantidades"]>({
    endpoint: `/importacoes/${loteId}/alunos`,
    method: "POST",
    body: { alunos, mapaPlanos },
    mock: () => {
      const lote = porId(mock.lotes, loteId, "importacoes");
      const q = lote.quantidades;
      const hoje = mock.DATA_REFERENCIA;
      for (const dados of alunos) {
        const existente = acharNaFederacao(dados);
        if (dados.erros.length || !dados.nome || (dados.cpf && !cpfValido(dados.cpf)) || existente?.escolaIds.includes(mock.escolaAtualId)) {
          q.ignorados += 1;
          continue;
        }
        if (existente) {
          existente.escolaIds.push(mock.escolaAtualId);
          lote.criados.vinculos.push(existente.id);
          q.vinculos += 1;
          continue;
        }
        const alunoId = `alu-imp-${lote.numero}-${lote.criados.alunos.length + 1}`;
        const modalidade = mock.modalidades.find((m) => semAcento(m.nome) === semAcento(dados.modalidade));
        const nivel = modalidade?.niveis.find((n) => semAcento(n.nome) === semAcento(dados.graduacao));
        const aluno: Aluno = {
          id: alunoId,
          nome: dados.nome,
          dataNascimento: dados.nascimento,
          genero: "Não declarado",
          cpf: dados.cpf || null,
          telefone: dados.telefone,
          email: dados.email || null,
          status: "inativo",
          verificado: false,
          alunoDesde: dados.cadastro || hoje,
          escolaIds: [mock.escolaAtualId],
          modalidadeIds: modalidade ? [modalidade.id] : [],
          turmaIds: [],
          contratoAtivoId: null,
          valorEmAtraso: 0,
          creditos: 0,
          graduacoes: [],
          observacoes: [dados.endereco && `Endereço: ${dados.endereco}`, dados.graduacao && !nivel && `Graduação na planilha: ${dados.graduacao}`]
            .filter(Boolean)
            .join("\n"),
          conferir: true,
        };
        mock.alunos.push(aluno);
        lote.criados.alunos.push(alunoId);
        q.alunos += 1;

        if (dados.plano) {
          let plano = mock.planos.find((p) => p.id === mapaPlanos[dados.plano]) ?? mock.planos.find((p) => p.nome === dados.plano);
          if (!plano) {
            plano = {
              id: `pln-imp-${lote.numero}-${lote.criados.planos.length + 1}`,
              nome: dados.plano,
              valorMensal: dados.valorPlano || dados.parcelas.at(-1)?.valor || 0,
              quantidadeModalidades: 1,
              aulasPorSemana: null,
              vigencia: "mensal",
              ativo: true,
            };
            mock.planos.push(plano);
            lote.criados.planos.push(plano.id);
            q.planos += 1;
          }
          const contratoId = `ctr-imp-${lote.numero}-${lote.criados.contratos.length + 1}`;
          const valorMensal = dados.valorPlano || plano.valorMensal;
          const inicio = dados.inicio || aluno.alunoDesde;
          const formaPagamento: FormaPagamento = "pix";
          mock.contratos.push({
            id: contratoId,
            numero: `IMP-${lote.numero}-${lote.criados.contratos.length + 1}`,
            alunoId,
            planoId: plano.id,
            modalidadeIds: aluno.modalidadeIds,
            valorMensal,
            diaVencimento: dados.diaVencimento || Number(dados.parcelas.at(-1)?.vencimento.slice(8)) || Number(inicio.slice(8)),
            inicio,
            fim: dados.fim || null,
            status: "ativo",
            formaPagamento,
            versoes: [{ versao: 1, data: inicio, descricao: "Importado", planoId: plano.id, valorMensal }],
          });
          lote.criados.contratos.push(contratoId);
          q.contratos += 1;
          aluno.contratoAtivoId = contratoId;
          aluno.status = "em_dia";

          for (const p of parcelasQueEntram(dados.parcelas, hoje)) {
            const id = `par-imp-${lote.numero}-${lote.criados.parcelas.length + 1}`;
            mock.parcelas.push({
              id,
              contratoId,
              alunoId,
              descricao: p.descricao,
              vencimento: p.vencimento,
              valor: p.valor,
              situacao: p.pagaEm ? "paga" : p.vencimento < hoje ? "atrasada" : "a_vencer",
              formaPagamento,
              pagaEm: p.pagaEm,
            });
            lote.criados.parcelas.push(id);
            q.parcelas += 1;
          }
          atualizarSituacaoDoAluno(alunoId);
        }
        if (modalidade && nivel) {
          aluno.graduacoes.push({ modalidadeId: modalidade.id, nivel: nivel.ordem, data: aluno.alunoDesde, avaliadorId: null });
        }
      }
      return q;
    },
  });

/** Tira tudo o que o lote criou, e nada mais. */
export const desfazerLote = (loteId: string) =>
  resolver<null>({
    endpoint: `/importacoes/${loteId}`,
    method: "DELETE",
    mock: () => {
      const lote = porId(mock.lotes, loteId, "importacoes");
      if (lote.desfeito) throw new ApiError("Este lote já foi desfeito.", 409, "/importacoes");
      if (Date.now() - Date.parse(lote.data) > PRAZO_DESFAZER_DIAS * 86_400_000) {
        throw new ApiError("O prazo de 7 dias para desfazer já passou.", 409, "/importacoes");
      }
      const remover = <T extends { id: string }>(lista: T[], ids: string[]) => {
        for (let i = lista.length - 1; i >= 0; i--) if (ids.includes(lista[i].id)) lista.splice(i, 1);
      };
      remover(mock.parcelas, lote.criados.parcelas);
      remover(mock.contratos, lote.criados.contratos);
      remover(mock.alunos, lote.criados.alunos);
      // Plano criado pelo lote só sai se nenhum outro contrato passou a usar.
      remover(mock.planos, lote.criados.planos.filter((id) => !mock.contratos.some((c) => c.planoId === id)));
      for (const id of lote.criados.vinculos) {
        const aluno = mock.alunos.find((a) => a.id === id);
        if (aluno) aluno.escolaIds = aluno.escolaIds.filter((e) => e !== mock.escolaAtualId);
      }
      lote.desfeito = true;
      return null;
    },
  });

/* ======================================================================
 * Conta de pagamento e notificações (CONFIG-08)
 * ==================================================================== */

const ajustesDaEscola = () => (mock.ajustes[mock.escolaAtualId] ??= structuredClone(mock.ajustesDeExemplo));

export const getAjustes = () => resolver<Ajustes>({ endpoint: "/ajustes", mock: () => structuredClone(ajustesDaEscola()) });

export const salvarAjustes = (dados: Partial<Ajustes>) =>
  resolver<Ajustes>({
    endpoint: "/ajustes",
    method: "PATCH",
    body: dados,
    mock: () => {
      if (dados.conta && Object.values(dados.conta).some((v) => !v.trim())) {
        throw new ApiError("Preencha todos os dados da conta.", 422, "/ajustes");
      }
      const dias = dados.notificacoes?.diasAntes;
      if (dias !== undefined && !(Number.isInteger(dias) && dias >= 1 && dias <= 30)) {
        throw new ApiError("Os dias antes do vencimento vão de 1 a 30.", 422, "/ajustes");
      }
      return structuredClone(Object.assign(ajustesDaEscola(), dados));
    },
  });
