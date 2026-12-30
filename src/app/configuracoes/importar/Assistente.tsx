"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import type { Mapeamento } from "@/lib/importacao/colunas";
import { prepararDados, type Correcao } from "@/lib/importacao/dados";
import type { ArquivoLido } from "@/lib/importacao/leitura";
import { conferir } from "./actions";
import { Arquivos } from "./Arquivos";
import { Colunas, mapaInicial } from "./Colunas";
import { Importar } from "./Importar";
import { Revisao, type Existentes } from "./Revisao";

const ETAPAS = ["Origem", "Arquivos", "Colunas", "Revisão", "Importar"];
const CHAVE_MAPA = "octa-mapeamento-importacao";

function lerMapaSalvo(): Mapeamento {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_MAPA) ?? "{}") as Mapeamento;
  } catch {
    return {};
  }
}

interface Props {
  planos: { id: string; nome: string }[];
  hoje: string;
  podeDesfazer: boolean;
}

export function Assistente({ planos, hoje, podeDesfazer }: Props) {
  const [etapa, setEtapa] = useState(0);
  const [origem, setOrigem] = useState<"nextfit" | "generica" | null>(null);
  const [arquivos, setArquivos] = useState<ArquivoLido[]>([]);
  const [mapa, setMapa] = useState<Mapeamento>({});
  const [salvarMapa, setSalvarMapa] = useState(true);
  const [correcoes, setCorrecoes] = useState<Record<string, Correcao>>({});
  const [mapaPlanos, setMapaPlanos] = useState<Record<string, string>>({});
  const [existentes, setExistentes] = useState<Existentes>({});
  const [conferindo, iniciar] = useTransition();
  const reconhecidos = arquivos.filter((a) => a.tipo);
  const { alunos, unidos } = etapa >= 3 ? prepararDados(reconhecidos, mapa, correcoes) : { alunos: [], unidos: 0 };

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
      const preparados = prepararDados(reconhecidos, mapa, correcoes).alunos;
      iniciar(async () => setExistentes(await conferir(preparados)));
    }
    setEtapa(etapa + 1);
  }

  function corrigir(chave: string, correcao: Correcao) {
    const novas = { ...correcoes, [chave]: correcao };
    setCorrecoes(novas);
    iniciar(async () => setExistentes(await conferir(prepararDados(reconhecidos, mapa, novas).alunos)));
  }

  const podeContinuar = [!!origem, reconhecidos.length > 0, Object.values(mapa).includes("nome"), !conferindo && alunos.length > 0][etapa];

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
      {etapa === 3 && (
        <Revisao
          alunos={alunos}
          unidos={unidos}
          existentes={existentes}
          planos={planos}
          mapaPlanos={mapaPlanos}
          onPlanos={setMapaPlanos}
          onCorrigir={corrigir}
        />
      )}
      {etapa === 4 && origem && (
        <Importar origem={origem} alunos={alunos} existentes={existentes} mapaPlanos={mapaPlanos} hoje={hoje} podeDesfazer={podeDesfazer} />
      )}

      <div className="flex gap-2">
        {etapa > 0 && (
          <button type="button" className={BOTAO.secundario} onClick={() => setEtapa(etapa - 1)}>
            Voltar
          </button>
        )}
        {etapa < 4 && (
          <button type="button" className={BOTAO.primario} disabled={!podeContinuar} onClick={continuar}>
            Continuar
          </button>
        )}
      </div>
    </div>
  );
}
