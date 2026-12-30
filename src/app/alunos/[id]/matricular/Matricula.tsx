"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SeletorTurmas } from "@/components/SeletorTurmas";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { MENSALIDADES, vencimentos } from "@/lib/contratos";
import { FORMAS } from "@/lib/financeiro";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import { DIAS_SEMANA } from "@/lib/turmas";
import type { FormaPagamento, Plano, Turma } from "@/types";
import { conferirCupom, matricular } from "./actions";

const ETAPAS = ["Plano", "Modalidades", "Turmas", "Pagamento", "Resumo"];

interface Props {
  alunoId: string;
  hoje: string;
  planos: Plano[];
  modalidades: { id: string; nome: string }[];
  turmas: Turma[];
  formas: FormaPagamento[];
}

export function Matricula({ alunoId, hoje, planos, modalidades, turmas, formas }: Props) {
  const router = useRouter();
  const [etapa, setEtapa] = useState(0);
  const [planoId, setPlano] = useState("");
  const [mods, setMods] = useState<string[]>([]);
  const [ids, setTurmas] = useState<string[]>([]);
  const [dia, setDia] = useState("");
  const [forma, setForma] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [cupom, setCupom] = useState("");
  const [resultado, setResultado] = useState<Awaited<ReturnType<typeof conferirCupom>> | null>(null);
  const [salvando, iniciar] = useTransition();
  const plano = planos.find((p) => p.id === planoId);
  const datas = plano && dia ? vencimentos(hoje, Number(dia), MENSALIDADES[plano.vigencia]) : [];
  const completa = [!!plano, mods.length > 0, true, !!dia && !!forma, true][etapa];

  function confirmar() {
    iniciar(async () => {
      const r = await matricular({
        alunoId,
        planoId,
        modalidadeIds: mods,
        turmaIds: ids.filter((id) => mods.includes(turmas.find((t) => t.id === id)?.modalidadeId ?? "")),
        diaVencimento: Number(dia),
        formaPagamento: forma as FormaPagamento,
        cupom,
      });
      if (!r.ok) return setErro(r.mensagem);
      router.push(`/alunos/${alunoId}/financeiro`);
    });
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <ol className="flex flex-wrap gap-3 text-sm">
        {ETAPAS.map((e, i) => (
          <li key={e} aria-current={i === etapa ? "step" : undefined} className={i === etapa ? "font-bold text-accent" : "text-muted"}>
            {i + 1}. {e}
          </li>
        ))}
      </ol>

      {etapa === 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {planos.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === planoId}
              onClick={() => {
                setPlano(p.id);
                setMods([]);
                setTurmas([]);
              }}
              className={`rounded-xl border bg-surface p-4 text-left ${p.id === planoId ? "border-accent" : "border-line"}`}
            >
              <span className="block font-semibold">{p.nome}</span>
              <span className="text-sm text-muted">
                {formatarMoeda(p.valorMensal)}/mês · {p.vigencia}
              </span>
            </button>
          ))}
        </div>
      )}

      {etapa === 1 && plano && (
        <fieldset>
          <legend className="text-sm text-muted">
            Escolha até {plano.quantidadeModalidades} ({mods.length} marcada{mods.length === 1 ? "" : "s"})
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {modalidades.map((m) => {
              const marcada = mods.includes(m.id);
              return (
                <label key={m.id} className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3">
                  <input
                    type="checkbox"
                    className="size-5 accent-[var(--accent)]"
                    checked={marcada}
                    disabled={!marcada && mods.length >= plano.quantidadeModalidades}
                    onChange={() => setMods(marcada ? mods.filter((x) => x !== m.id) : [...mods, m.id])}
                  />
                  {m.nome}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {etapa === 2 && <SeletorTurmas modalidades={modalidades.filter((m) => mods.includes(m.id))} turmas={turmas} escolhidas={ids} onMudar={setTurmas} />}

      {etapa === 3 && (
        <>
          <CampoSelecao id="dia" rotulo="Dia de vencimento" vazio="Escolha" value={dia} onChange={(e) => setDia(e.target.value)} opcoes={[1, 5, 10, 15, 20, 25].map((d) => ({ valor: String(d), rotulo: `Dia ${d}` }))} />
          <CampoSelecao id="forma" rotulo="Forma de pagamento" vazio="Escolha" value={forma} onChange={(e) => setForma(e.target.value)} opcoes={formas.map((f) => ({ valor: f, rotulo: FORMAS[f] }))} />
          {plano?.vigencia === "anual" && datas.length > 0 && (
            <div className="rounded-xl border border-line bg-surface p-4 text-sm">
              <p className="font-semibold">12 mensalidades, até {formatarData(datas[11])}</p>
              <p className="text-muted">{datas.map(formatarData).join(" · ")}</p>
            </div>
          )}
        </>
      )}

      {etapa === 4 && plano && (
        <>
        <div className="flex flex-wrap items-end gap-2">
          <CampoTexto
            id="cupom"
            rotulo="Cupom"
            opcional
            value={cupom}
            onChange={(e) => {
              setCupom(e.target.value);
              setResultado(null);
              setErro(null);
            }}
          />
          <button type="button" className={BOTAO.secundario} disabled={!cupom.trim()} onClick={() => iniciar(async () => setResultado(await conferirCupom(cupom, planoId)))}>
            Aplicar
          </button>
        </div>
        {resultado && (
          <p role="status" className={`text-sm ${resultado.ok ? "text-ok" : "text-accent"}`}>
            {resultado.ok ? `Com o cupom: ${formatarMoeda(resultado.valor)} por mês.` : resultado.mensagem}
          </p>
        )}
        <dl className="rounded-xl border border-line bg-surface p-4">
          <dt className="text-sm text-muted">Valor mensal</dt>
          <dd className="font-semibold">
            {plano.nome} · {formatarMoeda(plano.valorMensal)}
          </dd>
          <dt className="mt-2 text-sm text-muted">Primeiro vencimento</dt>
          <dd className="font-semibold">
            {formatarData(datas[0])} · {FORMAS[forma as FormaPagamento]}
          </dd>
          <dt className="mt-2 text-sm text-muted">Turmas</dt>
          <dd>
            {ids.length === 0 && "Nenhuma por enquanto"}
            {turmas
              .filter((t) => ids.includes(t.id) && mods.includes(t.modalidadeId))
              .map((t) => (
                <span key={t.id} className="block">
                  {modalidades.find((m) => m.id === t.modalidadeId)?.nome} · {DIAS_SEMANA[t.diaSemana].nome} {t.horario}
                </span>
              ))}
          </dd>
        </dl>
        </>
      )}

      {erro && (
        <p role="alert" className="text-sm text-accent">
          {erro}
        </p>
      )}
      <div className="flex gap-2">
        {etapa > 0 && (
          <button type="button" className={BOTAO.secundario} onClick={() => setEtapa(etapa - 1)}>
            Voltar
          </button>
        )}
        {etapa < 4 ? (
          <button type="button" className={BOTAO.primario} disabled={!completa} onClick={() => setEtapa(etapa + 1)}>
            Continuar
          </button>
        ) : (
          <button type="button" className={BOTAO.primario} disabled={salvando} onClick={confirmar}>
            {salvando ? "Matriculando…" : "Confirmar matrícula"}
          </button>
        )}
      </div>
    </div>
  );
}
