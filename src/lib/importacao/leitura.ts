/** Leitura dos arquivos exportados (CONFIG-03). Funções puras, rodam no navegador. */

export type TipoRelatorio = "clientes" | "contratos" | "receber" | "generica";

export interface ArquivoLido {
  nome: string;
  tipo: TipoRelatorio | null;
  colunas: string[];
  linhas: string[][];
}

export const NOMES_RELATORIO: Record<TipoRelatorio, string> = {
  clientes: "Clientes",
  contratos: "Clientes por contrato",
  receber: "Contas a receber",
  generica: "Planilha genérica",
};

/** UTF-8 quando os bytes são válidos; senão, Latin-1 (o padrão do Excel antigo). */
export function decodificar(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/^\uFEFF/, "");
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

export function detectarSeparador(texto: string): ";" | "," {
  const cabecalho = texto.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, "");
  return cabecalho.split(";").length >= cabecalho.split(",").length ? ";" : ",";
}

export function lerCsv(texto: string, separador = detectarSeparador(texto)): string[][] {
  const linhas: string[][] = [];
  let linha: string[] = [];
  let celula = "";
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') celula += texto[++i];
      else if (c === '"') aspas = false;
      else celula += c;
    } else if (c === '"') aspas = true;
    else if (c === separador) {
      linha.push(celula);
      celula = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linhas.push([...linha, celula]);
      linha = [];
      celula = "";
    } else celula += c;
  }
  if (celula || linha.length) linhas.push([...linha, celula]);
  return linhas.filter((l) => l.some((v) => v.trim()));
}

export const semAcento = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Qual relatório da NextFit é, pelos nomes das colunas. */
export function reconhecer(colunas: string[]): TipoRelatorio | null {
  const c = new Set(colunas.map(semAcento));
  const tem = (...nomes: string[]) => nomes.every((n) => c.has(n));
  const nome = c.has("nome") || c.has("cliente");
  if (nome && tem("vencimento", "valor")) return "receber";
  if (nome && tem("contrato", "valor")) return "contratos";
  if (tem("nome") && (c.has("data cadastro") || c.has("cpf"))) return "clientes";
  return null;
}

export function montarArquivo(nome: string, tabela: string[][], origem: "nextfit" | "generica"): ArquivoLido {
  const [colunas = [], ...linhas] = tabela;
  const tipo = reconhecer(colunas);
  return {
    nome,
    tipo: tipo ?? (origem === "generica" && colunas.some((c) => semAcento(c) === "nome") ? "generica" : null),
    colunas: colunas.map((c) => c.trim()),
    linhas,
  };
}
