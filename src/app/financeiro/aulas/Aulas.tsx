"use client";

import { useState } from "react";
import { BotaoExportar } from "@/components/ui/BotaoExportar";
import { CampoTexto } from "@/components/ui/Campo";
import { aulasDadas, contarAulas } from "@/lib/aulasPorInstrutor";
import type { RegistroChamada, Turma } from "@/types";

interface Props {
  turmas: Turma[];
  chamadas: RegistroChamada[];
  instrutores: { id: string; nome: string }[];
  de: string;
  ate: string;
}

export function Aulas({ turmas, chamadas, instrutores, de: deInicial, ate: ateInicial }: Props) {
  const [de, setDe] = useState(deInicial);
  const [ate, setAte] = useState(ateInicial);
  const linhas = contarAulas(turmas, chamadas, instrutores.map((i) => i.id), de, ate).map((a) => ({
    ...a,
    nome: instrutores.find((i) => i.id === a.instrutorId)!.nome,
    dadas: aulasDadas(a),
  }));
  const colunas = ["Instrutor", "Previstas", "Como substituto", "Substituído", "Aulas dadas"];
  const valores = linhas.map((l) => [l.nome, l.previstas, l.comoSubstituto, l.substituido, l.dadas]);

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <CampoTexto id="de" rotulo="De" type="date" value={de} onChange={(e) => setDe(e.target.value)} />
        <CampoTexto id="ate" rotulo="Até" type="date" value={ate} onChange={(e) => setAte(e.target.value)} />
        <BotaoExportar nome="aulas-por-instrutor" colunas={colunas} linhas={valores} />
      </div>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="text-muted">
            <tr>
              {colunas.map((c, i) => (
                <th key={c} className={`p-3 ${i ? "text-right" : "text-left"}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {valores.map((l) => (
              <tr key={l[0]} className="border-t border-line">
                {l.map((v, i) => (
                  <td key={i} className={`p-3 tabular-nums ${i ? "text-right" : "font-semibold"}`}>
                    {i === 2 && v ? `+${v}` : i === 3 && v ? `−${v}` : v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">O cálculo do valor a pagar a cada instrutor entra depois (FUT-12).</p>
    </div>
  );
}
