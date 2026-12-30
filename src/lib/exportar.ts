/**
 * Exportação de tabelas (FINANCEIRO-08). Roda no navegador.
 * CSV com ";" e BOM, para o Excel em português abrir com acentos; números com vírgula.
 */
export type Celula = string | number;

export function montarCsv(colunas: string[], linhas: Celula[][]): string {
  const celula = (v: Celula) => {
    const texto = typeof v === "number" ? String(Math.round(v * 100) / 100).replace(".", ",") : v;
    // Texto começando com = + - @ viraria fórmula na planilha.
    const seguro = typeof v === "string" && /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
    return /[";\n\r]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
  };
  return "\uFEFF" + [colunas, ...linhas].map((l) => l.map(celula).join(";")).join("\r\n");
}

export function baixar(nome: string, conteudo: Blob) {
  const url = URL.createObjectURL(conteudo);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportar(nome: string, colunas: string[], linhas: Celula[][], formato: "csv" | "xlsx") {
  if (formato === "csv") {
    baixar(`${nome}.csv`, new Blob([montarCsv(colunas, linhas)], { type: "text/csv;charset=utf-8" }));
    return;
  }
  const { default: escrever } = await import("write-excel-file/browser");
  const dados = [
    colunas.map((c) => ({ value: c, fontWeight: "bold" as const })),
    ...linhas.map((l) =>
      l.map((v) =>
        typeof v === "number"
          ? { value: v, type: Number, format: Number.isInteger(v) ? "0" : "#,##0.00" }
          : { value: v, type: String },
      ),
    ),
  ];
  await escrever(dados).toFile(`${nome}.xlsx`);
}
