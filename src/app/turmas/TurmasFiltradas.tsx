"use client";

import { useState } from "react";
import { DIAS_SEMANA, type LinhaGrade } from "@/lib/turmas";
import { CardTurmaGrade, GradeSemanal } from "./GradeSemanal";
import { useDiaDeHoje } from "./useDiaDeHoje";

export interface ModalidadeFiltro {
  nome: string;
  cor: string;
}

/** Grade com o filtro por modalidade; no celular vira uma lista por dia (TURMAS-02). */
export function TurmasFiltradas({ linhas, modalidades }: { linhas: LinhaGrade[]; modalidades: ModalidadeFiltro[] }) {
  const [filtro, setFiltro] = useState<string | null>(null);
  const hoje = useDiaDeHoje();
  const [diaEscolhido, setDia] = useState<number | null>(null);
  const dia = diaEscolhido ?? hoje ?? 0;

  const filtradas = linhas
    .map((l) => ({ ...l, dias: l.dias.map((c) => c.filter((t) => !filtro || t.modalidadeNome === filtro)) }))
    .filter((l) => l.dias.some((c) => c.length > 0));
  const doDia = filtradas.flatMap((l) => l.dias[dia] ?? []);

  return (
    <>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por modalidade">
        <Pilula ativa={filtro === null} onClick={() => setFiltro(null)}>
          Todas
        </Pilula>
        {modalidades.map((m) => (
          <Pilula key={m.nome} ativa={filtro === m.nome} cor={m.cor} onClick={() => setFiltro(m.nome)}>
            {m.nome}
          </Pilula>
        ))}
      </div>

      {filtradas.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
          Nenhuma turma de {filtro} na grade.
        </p>
      ) : (
        <>
          <div className="hidden md:block">
            <GradeSemanal linhas={filtradas} />
          </div>
          <div className="mt-4 md:hidden">
            <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Dia da semana">
              {DIAS_SEMANA.map((d) => (
                <button
                  key={d.dia}
                  type="button"
                  role="tab"
                  aria-selected={dia === d.dia}
                  onClick={() => setDia(d.dia)}
                  className={`min-h-11 flex-1 rounded-lg px-2 text-sm font-semibold ${
                    dia === d.dia ? "bg-accent text-accent-ink" : "border border-line bg-surface"
                  }`}
                >
                  {d.curto}
                </button>
              ))}
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {doDia.map((t) => (
                <li key={t.id}>
                  <CardTurmaGrade turma={t} />
                </li>
              ))}
            </ul>
            {doDia.length === 0 && <p className="p-6 text-center text-sm text-muted">Sem aulas neste dia.</p>}
          </div>
        </>
      )}
    </>
  );
}

function Pilula({ ativa, cor, onClick, children }: { ativa: boolean; cor?: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={ativa}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${
        ativa ? "border-ink bg-ink text-bg" : "border-line bg-surface hover:bg-surface-2"
      }`}
    >
      {cor && <span className="size-2.5 rounded-full" style={{ backgroundColor: cor }} aria-hidden />}
      {children}
    </button>
  );
}
