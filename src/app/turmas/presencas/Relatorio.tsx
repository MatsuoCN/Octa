"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { BotaoExportar } from "@/components/ui/BotaoExportar";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { Vazio } from "@/components/ui/Vazio";
import { formatarData } from "@/lib/formatadores";
import { linkWhatsApp } from "@/lib/perfilAluno";
import { faltantes, frequenciaPorAluno } from "@/lib/presencas";
import type { Aluno, RegistroChamada } from "@/types";

interface Props {
  hoje: string;
  inicio: string;
  alunos: Aluno[];
  chamadas: RegistroChamada[];
  turmas: { id: string; modalidadeId: string; rotulo: string }[];
  modalidades: { valor: string; rotulo: string }[];
}

export function Relatorio({ hoje, inicio, alunos, chamadas, turmas, modalidades }: Props) {
  const [aba, setAba] = useState<"frequencia" | "faltantes">("frequencia");
  const [de, setDe] = useState(inicio);
  const [ate, setAte] = useState(hoje);
  const [turma, setTurma] = useState("");
  const [modalidade, setModalidade] = useState("");
  const [dias, setDias] = useState(14);

  const turmasValidas = new Set(
    turmas.filter((t) => (!turma || t.id === turma) && (!modalidade || t.modalidadeId === modalidade)).map((t) => t.id),
  );
  const filtradas = chamadas.filter((c) => c.data >= de && c.data <= ate && turmasValidas.has(c.turmaId));
  const escolhidos = turma || modalidade ? alunos.filter((a) => a.turmaIds.some((id) => turmasValidas.has(id))) : alunos;
  const frequencia = frequenciaPorAluno(escolhidos, filtradas);
  const sumidos = faltantes(
    escolhidos,
    chamadas.filter((c) => turmasValidas.has(c.turmaId)),
    hoje,
    dias,
  );

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="flex gap-2 overflow-x-auto" role="tablist">
        {(["frequencia", "faltantes"] as const).map((a) => (
          <button
            key={a}
            type="button"
            role="tab"
            aria-selected={aba === a}
            onClick={() => setAba(a)}
            className={`min-h-11 border-b-2 px-4 text-sm font-semibold ${aba === a ? "border-accent" : "border-transparent text-muted"}`}
          >
            {a === "frequencia" ? "Frequência" : "Faltantes"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {aba === "frequencia" ? (
          <>
            <CampoTexto id="de" rotulo="De" type="date" value={de} onChange={(e) => setDe(e.target.value)} />
            <CampoTexto id="ate" rotulo="Até" type="date" value={ate} onChange={(e) => setAte(e.target.value)} />
          </>
        ) : (
          <CampoTexto id="dias" rotulo="Sem vir há mais de (dias)" type="number" min={1} value={dias} onChange={(e) => setDias(Number(e.target.value))} />
        )}
        <CampoSelecao id="turma" rotulo="Turma" vazio="Todas" value={turma} onChange={(e) => setTurma(e.target.value)} opcoes={turmas.map((t) => ({ valor: t.id, rotulo: t.rotulo }))} />
        <CampoSelecao id="modalidade" rotulo="Modalidade" vazio="Todas" value={modalidade} onChange={(e) => setModalidade(e.target.value)} opcoes={modalidades} />
      </div>

      {aba === "frequencia" ? (
        <>
          <BotaoExportar
            nome="frequencia"
            colunas={["Aluno", "Aulas previstas", "Presenças", "Frequência (%)"]}
            linhas={frequencia.map((f) => [f.nome, f.previstas, f.presencas, f.percentual])}
          />
          {frequencia.length === 0 ? (
            <Vazio titulo="Nenhuma aula no período" />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="w-full text-sm">
                <thead className="text-left text-muted">
                  <tr>
                    <th className="p-3">Aluno</th>
                    <th className="p-3 text-right">Previstas</th>
                    <th className="p-3 text-right">Presenças</th>
                    <th className="p-3 text-right">%</th>
                  </tr>
                </thead>
                <tbody>
                  {frequencia.map((f) => (
                    <tr key={f.alunoId} className="border-t border-line">
                      <td className="p-3 font-semibold">
                        <Link href={`/alunos/${f.alunoId}`} className="hover:underline">
                          {f.nome}
                        </Link>
                      </td>
                      <td className="p-3 text-right tabular-nums">{f.previstas}</td>
                      <td className="p-3 text-right tabular-nums">{f.presencas}</td>
                      <td className="p-3 text-right tabular-nums">{f.percentual}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <>
          <BotaoExportar
            nome="faltantes"
            colunas={["Aluno", "Telefone", "Última presença"]}
            linhas={sumidos.map((f) => [f.nome, f.telefone, f.ultimaPresenca ? formatarData(f.ultimaPresenca) : "Sem registro"])}
          />
          {sumidos.length === 0 ? (
            <Vazio titulo="Ninguém sumido" texto={`Todos vieram nos últimos ${dias} dias.`} />
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
              {sumidos.map((f) => {
                const zap = linkWhatsApp(f.telefone);
                return (
                  <li key={f.alunoId} className="flex items-center gap-3 px-4 py-2">
                    <div className="min-w-0 flex-1">
                      <Link href={`/alunos/${f.alunoId}`} className="block truncate font-semibold hover:underline">
                        {f.nome}
                      </Link>
                      <p className="text-sm text-muted">
                        {f.ultimaPresenca ? `Veio pela última vez em ${formatarData(f.ultimaPresenca)}` : "Sem presença registrada"}
                      </p>
                    </div>
                    {zap && (
                      <a href={zap} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp de ${f.nome}`} className="inline-flex size-11 items-center justify-center rounded-lg border border-line hover:bg-surface-2">
                        <MessageCircle className="size-4" aria-hidden />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
