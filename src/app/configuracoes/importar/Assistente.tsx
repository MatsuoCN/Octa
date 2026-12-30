"use client";

import { useState } from "react";
import { BOTAO } from "@/components/ui/Botao";
import type { Mapeamento } from "@/lib/importacao/colunas";
import type { ArquivoLido } from "@/lib/importacao/leitura";
import { Arquivos } from "./Arquivos";
import { Colunas, mapaInicial } from "./Colunas";

const ETAPAS = ["Origem", "Arquivos", "Colunas", "Revisão", "Importar"];
const CHAVE_MAPA = "octa-mapeamento-importacao";

function lerMapaSalvo(): Mapeamento {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_MAPA) ?? "{}") as Mapeamento;
  } catch {
    return {};
  }
}

export function Assistente() {
  const [etapa, setEtapa] = useState(0);
  const [origem, setOrigem] = useState<"nextfit" | "generica" | null>(null);
  const [arquivos, setArquivos] = useState<ArquivoLido[]>([]);
  const [mapa, setMapa] = useState<Mapeamento>({});
  const [salvarMapa, setSalvarMapa] = useState(true);
  const reconhecidos = arquivos.filter((a) => a.tipo);
  function continuar() {
    if (etapa === 1) setMapa(mapaInicial(reconhecidos, lerMapaSalvo()));
    if (etapa === 2) {
      if (salvarMapa) {
        try {
          localStorage.setItem(CHAVE_MAPA, JSON.stringify(mapa));
        } catch {
          // Sem armazenamento, só não lembra na próxima vez.
        }
      }
    }
    setEtapa(etapa + 1);
  }

  const podeContinuar = [!!origem, reconhecidos.length > 0, Object.values(mapa).includes("nome"), false][etapa];

  return (
    <div className="mt-4 flex max-w-4xl flex-col gap-4">
      <ol className="flex flex-wrap gap-3 text-sm">
        {ETAPAS.map((e, i) => (
          <li key={e} aria-current={i === etapa ? "step" : undefined} className={i === etapa ? "font-bold text-accent" : "text-muted"}>
            {i + 1}. {e}
          </li>
        ))}
      </ol>

      {etapa === 0 && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                ["nextfit", "NextFit", "Relatórios exportados da NextFit."],
                ["generica", "Planilha genérica", "Qualquer planilha com uma linha por aluno."],
              ] as const
            ).map(([valor, titulo, texto]) => (
              <button
                key={valor}
                type="button"
                aria-pressed={origem === valor}
                onClick={() => {
                  setOrigem(valor);
                  setArquivos([]);
                }}
                className={`rounded-xl border bg-surface p-4 text-left ${origem === valor ? "border-accent" : "border-line"}`}
              >
                <span className="block font-semibold">{titulo}</span>
                <span className="text-sm text-muted">{texto}</span>
              </button>
            ))}
          </div>
          {origem === "nextfit" && (
            <section className="rounded-xl border border-line bg-surface p-4 text-sm">
              <h2 className="font-semibold">Exporte estes três relatórios na NextFit</h2>
              <ol className="mt-2 list-decimal pl-5">
                <li>Relatórios › Clientes › Clientes</li>
                <li>Clientes por contrato (ou Contratos a vencer)</li>
                <li>Relatórios › Financeiro › Contas a receber</li>
              </ol>
              <p className="mt-2">Em cada um, use o botão “Exportar para Excel”.</p>
              <p className="mt-3 rounded-lg bg-gold-soft p-3 text-gold">
                Cartões salvos não saem da NextFit. Depois da importação, cada aluno vai receber um link para cadastrar o cartão de novo.
              </p>
            </section>
          )}
        </>
      )}

      {etapa === 1 && origem && <Arquivos origem={origem} arquivos={arquivos} onMudar={setArquivos} />}
      {etapa === 2 && <Colunas arquivos={reconhecidos} mapa={mapa} onMudar={setMapa} salvar={salvarMapa} onSalvar={setSalvarMapa} />}
      <div className="flex gap-2">
        {etapa > 0 && (
          <button type="button" className={BOTAO.secundario} onClick={() => setEtapa(etapa - 1)}>
            Voltar
          </button>
        )}
        {etapa < 3 && (
          <button type="button" className={BOTAO.primario} disabled={!podeContinuar} onClick={continuar}>
            Continuar
          </button>
        )}
      </div>
    </div>
  );
}
