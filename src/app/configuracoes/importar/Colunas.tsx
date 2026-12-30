"use client";

import { CAMPOS_OCTA, sugerir, type CampoOcta, type Confianca, type Mapeamento } from "@/lib/importacao/colunas";
import { NOMES_RELATORIO, semAcento, type ArquivoLido } from "@/lib/importacao/leitura";

const CONFIANCA: Record<Confianca, string> = { alta: "Alta", media: "Média", baixa: "Baixa" };

/** Sugestão para todas as colunas; o que foi salvo da última vez ganha. */
export function mapaInicial(arquivos: ArquivoLido[], salvo: Mapeamento): Mapeamento {
  const mapa: Mapeamento = {};
  for (const a of arquivos) {
    for (const coluna of a.colunas) {
      const chave = semAcento(coluna);
      mapa[chave] ??= salvo[chave] ?? sugerir(coluna, a.tipo === "receber", a.tipo === "contratos").campo;
    }
  }
  return mapa;
}

interface Props {
  arquivos: ArquivoLido[];
  mapa: Mapeamento;
  onMudar: (mapa: Mapeamento) => void;
  salvar: boolean;
  onSalvar: (salvar: boolean) => void;
}

export function Colunas({ arquivos, mapa, onMudar, salvar, onSalvar }: Props) {
  // Uma linha por nome de coluna, mesmo que ela apareça em mais de um arquivo.
  const colunas = new Map<string, { coluna: string; arquivo: ArquivoLido; indice: number }>();
  for (const arquivo of arquivos) {
    arquivo.colunas.forEach((coluna, indice) => {
      const chave = semAcento(coluna);
      if (!colunas.has(chave)) colunas.set(chave, { coluna, arquivo, indice });
    });
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="text-left text-muted">
            <tr>
              <th className="p-3">Coluna na planilha</th>
              <th className="p-3">Exemplo</th>
              <th className="p-3">Campo no Octa</th>
              <th className="p-3">Confiança</th>
            </tr>
          </thead>
          <tbody>
            {[...colunas].map(([chave, c]) => {
              const sugestao = sugerir(c.coluna, c.arquivo.tipo === "receber", c.arquivo.tipo === "contratos");
              return (
                <tr key={chave} className="border-t border-line">
                  <td className="p-3">
                    <span className="font-semibold">{c.coluna}</span>
                    <span className="block text-xs text-muted">{NOMES_RELATORIO[c.arquivo.tipo!]}</span>
                  </td>
                  <td className="max-w-48 truncate p-3 text-muted">{c.arquivo.linhas.find((l) => l[c.indice])?.[c.indice] ?? "—"}</td>
                  <td className="p-3">
                    <select
                      aria-label={`Campo do Octa para ${c.coluna}`}
                      className="min-h-11 rounded-lg border border-line bg-surface px-2"
                      value={mapa[chave] ?? ""}
                      onChange={(e) => onMudar({ ...mapa, [chave]: e.target.value as CampoOcta | "" })}
                    >
                      <option value="">Ignorar coluna</option>
                      {Object.entries(CAMPOS_OCTA).map(([valor, rotulo]) => (
                        <option key={valor} value={valor}>
                          {rotulo}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">{(mapa[chave] ?? "") === sugestao.campo ? CONFIANCA[sugestao.confianca] : "Manual"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" className="size-5 accent-[var(--accent)]" checked={salvar} onChange={(e) => onSalvar(e.target.checked)} />
        Salvar este mapeamento para a próxima importação
      </label>
    </>
  );
}
