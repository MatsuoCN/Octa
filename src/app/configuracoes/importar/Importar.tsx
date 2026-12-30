"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { parcelasQueEntram, type AlunoImportado } from "@/lib/importacao/dados";
import type { Existentes } from "./Revisao";
import { comecar, importarParte } from "./actions";
import { Desfazer } from "./Desfazer";

const TAMANHO_DA_PARTE = 25;

interface Props {
  origem: "nextfit" | "generica";
  alunos: AlunoImportado[];
  existentes: Existentes;
  mapaPlanos: Record<string, string>;
  hoje: string;
  podeDesfazer: boolean;
}

export function Importar({ origem, alunos, existentes, mapaPlanos, hoje, podeDesfazer }: Props) {
  const entram = alunos.filter((a) => !a.erros.length && existentes[a.chave] !== "aqui");
  const novos = entram.filter((a) => existentes[a.chave] !== "outra_escola");
  const resumo = [
    ["Alunos novos", novos.length],
    ["Vínculos", entram.length - novos.length],
    ["Contratos", novos.filter((a) => a.plano).length],
    ["Parcelas em aberto", novos.reduce((n, a) => n + (a.plano ? a.parcelas.filter((p) => !p.pagaEm).length : 0), 0)],
    ["Parcelas pagas (12 meses)", novos.reduce((n, a) => n + (a.plano ? parcelasQueEntram(a.parcelas, hoje).filter((p) => p.pagaEm).length : 0), 0)],
    ["Linhas ignoradas", alunos.length - entram.length],
  ] as const;
  const [feitos, setFeitos] = useState(0);
  const [lote, setLote] = useState<string | null>(null);
  const [fim, setFim] = useState<"ok" | "desfeito" | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [importando, iniciar] = useTransition();

  function importar() {
    setErro(null);
    iniciar(async () => {
      const inicio = await comecar(origem);
      if (!inicio.ok) return setErro(inicio.mensagem);
      setLote(inicio.id!);
      for (let i = 0; i < entram.length; i += TAMANHO_DA_PARTE) {
        const r = await importarParte(inicio.id!, entram.slice(i, i + TAMANHO_DA_PARTE), mapaPlanos);
        if (!r.ok) return setErro(r.mensagem);
        setFeitos(Math.min(entram.length, i + TAMANHO_DA_PARTE));
      }
      setFim("ok");
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {resumo.map(([rotulo, n]) => (
          <div key={rotulo} className="rounded-xl border border-line bg-surface p-4">
            <dt className="text-sm text-muted">{rotulo}</dt>
            <dd className="font-display text-2xl font-bold">{n}</dd>
          </div>
        ))}
      </dl>

      {(importando || fim) && (
        <progress value={feitos} max={entram.length || 1} className="h-3 w-full accent-[var(--accent)]" aria-label="Andamento da importação" />
      )}
      {erro && <p role="alert" className="text-sm text-accent">{erro}</p>}

      {!lote && (
        <button type="button" className={`${BOTAO.primario} self-start`} disabled={importando || entram.length === 0} onClick={importar}>
          Importar
        </button>
      )}
      {fim === "ok" && (
        <div role="status" className="flex flex-col gap-3 rounded-xl bg-ok-soft p-4">
          <p className="font-semibold text-ok">Importação concluída: {feitos} registros.</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/alunos" className={BOTAO.primario}>
              Ver alunos
            </Link>
            <button type="button" disabled title="O envio entra com o gateway (FUT-06)" className={`${BOTAO.secundario} opacity-60`}>
              Enviar link de cartão aos recorrentes
            </button>
          </div>
        </div>
      )}
      {lote && fim !== "desfeito" && !importando && podeDesfazer && <Desfazer loteId={lote} onFeito={() => setFim("desfeito")} />}
      {fim === "desfeito" && <p role="status" className="font-semibold">Importação desfeita.</p>}
    </div>
  );
}
