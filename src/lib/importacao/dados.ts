/** Arruma, junta e confere os dados antes de importar (CONFIG-05). Funções puras. */
import { cpfValido, formatarTelefoneDigitado, soDigitos } from "../cadastroAluno.ts";
import type { CampoOcta, Mapeamento } from "./colunas.ts";
import { semAcento, type ArquivoLido } from "./leitura.ts";

export interface ParcelaImportada {
  descricao: string;
  vencimento: string;
  valor: number;
  pagaEm: string | null;
}

export interface AlunoImportado {
  /** "arquivo:linha" da primeira linha que criou o registro. */
  chave: string;
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  nascimento: string;
  endereco: string;
  cadastro: string;
  plano: string;
  valorPlano: number;
  inicio: string;
  fim: string;
  diaVencimento: number;
  modalidade: string;
  graduacao: string;
  parcelas: ParcelaImportada[];
  erros: string[];
  avisos: string[];
}

export interface Correcao {
  nome?: string;
  cpf?: string;
}

/** "12/03/1994" ou "1994-03-12" -> "1994-03-12"; inválida -> "". */
export function lerData(texto: string): string {
  const t = texto.trim();
  const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t);
  const iso = br ? `${br[3]}-${br[2].padStart(2, "0")}-${br[1].padStart(2, "0")}` : t;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const data = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(iso) ? iso : "";
}

/** "R$ 1.234,56" -> 1234.56 */
export function lerValor(texto: string): number {
  const t = texto.replace(/[^\d,.-]/g, "");
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) ? n : 0;
}

const MINUSCULAS = new Set(["de", "da", "do", "das", "dos", "e"]);

/** "MARIA DE SOUZA" -> "Maria de Souza". Nome já misturado fica como está. */
export function arrumarNome(nome: string): string {
  const limpo = nome.trim().replace(/\s+/g, " ");
  if (limpo !== limpo.toUpperCase() && limpo !== limpo.toLowerCase()) return limpo;
  return limpo
    .toLowerCase()
    .split(" ")
    .map((p, i) => (i > 0 && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(" ");
}

function lerLinha(arquivo: ArquivoLido, linha: string[], mapa: Mapeamento): Partial<Record<CampoOcta, string>> {
  const dados: Partial<Record<CampoOcta, string>> = {};
  arquivo.colunas.forEach((coluna, i) => {
    const campo = mapa[semAcento(coluna)];
    if (campo && linha[i]?.trim()) dados[campo] = linha[i].trim();
  });
  return dados;
}

/** Mesma pessoa: por CPF; depois telefone; depois nome e nascimento. CPFs diferentes nunca se juntam. */
function mesmaPessoa(a: AlunoImportado, b: AlunoImportado): boolean {
  if (a.cpf && b.cpf) return a.cpf === b.cpf;
  const nascimentoBate = !a.nascimento || !b.nascimento || a.nascimento === b.nascimento;
  if (a.telefone && a.telefone === b.telefone && nascimentoBate) return true;
  return !!a.nome && semAcento(a.nome) === semAcento(b.nome) && nascimentoBate;
}

export function prepararDados(
  arquivos: ArquivoLido[],
  mapa: Mapeamento,
  correcoes: Record<string, Correcao> = {},
  ddd = "85",
): { alunos: AlunoImportado[]; unidos: number } {
  const alunos: AlunoImportado[] = [];
  let unidos = 0;
  // O cadastro vem primeiro; contratos e parcelas se encaixam nele.
  const ordem = ["clientes", "generica", "contratos", "receber"];
  const ordenados = arquivos.filter((a) => a.tipo).sort((a, b) => ordem.indexOf(a.tipo!) - ordem.indexOf(b.tipo!));

  for (const arquivo of ordenados) {
    arquivo.linhas.forEach((linha, i) => {
      const chave = `${arquivo.nome}:${i + 2}`;
      const d = { ...lerLinha(arquivo, linha, mapa), ...correcoes[chave] };
      let telefone = soDigitos(d.telefone ?? "");
      const avisos: string[] = [];
      if (telefone.length === 8 || telefone.length === 9) {
        telefone = ddd + telefone;
        avisos.push(`Telefone sem DDD: usando ${ddd}.`);
      }
      const novo: AlunoImportado = {
        chave,
        nome: arrumarNome(d.nome ?? ""),
        cpf: soDigitos(d.cpf ?? ""),
        telefone: telefone ? formatarTelefoneDigitado(telefone) : "",
        email: (d.email ?? "").toLowerCase(),
        nascimento: lerData(d.nascimento ?? ""),
        endereco: d.endereco ?? "",
        cadastro: lerData(d.cadastro ?? ""),
        plano: d.plano ?? "",
        valorPlano: lerValor(d.valorPlano ?? ""),
        inicio: lerData(d.inicio ?? ""),
        fim: lerData(d.fim ?? ""),
        diaVencimento: Number(d.diaVencimento) || 0,
        modalidade: d.modalidade ?? "",
        graduacao: d.graduacao ?? "",
        parcelas: [],
        erros: [],
        avisos,
      };
      const vencimento = lerData(d.vencimento ?? "");
      const parcela = vencimento
        ? { descricao: d.descricao ?? "Mensalidade", vencimento, valor: lerValor(d.valor ?? ""), pagaEm: lerData(d.pagaEm ?? "") || null }
        : null;

      const existente = alunos.find((a) => mesmaPessoa(a, novo));
      if (!existente) {
        if (parcela) novo.parcelas.push(parcela);
        alunos.push(novo);
        return;
      }
      // Linha repetida no cadastro conta como duplicado; as de contrato e parcela são esperadas.
      if (arquivo.tipo === "clientes" || arquivo.tipo === "generica") unidos++;
      for (const campo of ["cpf", "telefone", "email", "nascimento", "endereco", "cadastro", "plano", "inicio", "fim", "modalidade", "graduacao"] as const) {
        existente[campo] ||= novo[campo];
      }
      existente.valorPlano ||= novo.valorPlano;
      existente.diaVencimento ||= novo.diaVencimento;
      existente.avisos = [...new Set([...existente.avisos, ...avisos])];
      if (parcela) existente.parcelas.push(parcela);
    });
  }

  for (const a of alunos) {
    if (!a.nome) a.erros.push("Linha sem nome.");
    if (a.cpf && !cpfValido(a.cpf)) a.erros.push("CPF inválido.");
    if (!a.cpf) a.avisos.push("Sem CPF.");
    if (!a.telefone) a.avisos.push("Sem telefone.");
  }
  return { alunos, unidos };
}

/** Só parcelas em aberto e o que foi pago nos últimos 12 meses. */
export function parcelasQueEntram(parcelas: ParcelaImportada[], hoje: string): ParcelaImportada[] {
  const limite = `${Number(hoje.slice(0, 4)) - 1}${hoje.slice(4)}`;
  return parcelas.filter((p) => !p.pagaEm || p.vencimento >= limite);
}
