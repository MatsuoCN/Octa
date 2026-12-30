"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { SeletorTurmas } from "@/components/SeletorTurmas";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao } from "@/components/ui/Campo";
import { Janela } from "@/components/ui/Janela";
import { proporcional } from "@/lib/contratos";
import { formatarMoeda } from "@/lib/formatadores";
import type { Plano, Turma } from "@/types";
import { desfazer, trocar } from "./actions";

interface Props {
  alunoId: string;
  valorAtual: number;
  planoAtualId: string;
  modalidadeIds: string[];
  dias: number;
  planos: Plano[];
  modalidades: { id: string; nome: string }[];
  turmas: Turma[];
  turmasAtuais: string[];
}

export function TrocarPlano({ alunoId, valorAtual, planoAtualId, modalidadeIds, dias, planos, modalidades, turmas, turmasAtuais }: Props) {
  const [aberta, setAberta] = useState(false);
  const [planoId, setPlano] = useState("");
  const [mods, setMods] = useState(modalidadeIds);
  const [ids, setIds] = useState(turmasAtuais);
  const [cobrarEm, setCobrarEm] = useState<"parcela" | "pix">("parcela");
  const [feito, setFeito] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  const plano = planos.find((p) => p.id === planoId);
  const diferenca = plano ? proporcional(valorAtual, plano.valorMensal, dias) : 0;

  function confirmar() {
    if (!plano || !mods.length || mods.length > plano.quantidadeModalidades) return setErro("Confira o plano e as modalidades.");
    setErro(null);
    iniciar(async () => {
      const turmaIds = ids.filter((id) => mods.includes(turmas.find((t) => t.id === id)?.modalidadeId ?? ""));
      const r = await trocar({ alunoId, planoId, modalidadeIds: mods, turmaIds, cobrarEm });
      if (!r.ok) return setErro(r.mensagem);
      setFeito(r.id ?? null);
      setAberta(false);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={BOTAO.primario} onClick={() => { setAberta(true); setErro(null); }}>
        Trocar plano
      </button>
      {feito && (
        <p role="status" className="text-sm">
          Plano trocado.{" "}
          <button
            type="button"
            disabled={salvando}
            className="min-h-11 font-semibold text-accent hover:underline"
            onClick={() =>
              iniciar(async () => {
                const r = await desfazer(feito);
                if (r.ok) setFeito(null);
                else setErro(r.mensagem);
              })
            }
          >
            Desfazer
          </button>
          {cobrarEm === "pix" && (
            <Link href="/financeiro/parcelas" className="ml-3 underline">
              Gerar o PIX em Parcelas
            </Link>
          )}
        </p>
      )}
      {erro && !aberta && <p role="alert" className="text-sm text-accent">{erro}</p>}

      <Janela aberta={aberta} onFechar={() => setAberta(false)} titulo="Trocar plano">
        <div className="flex flex-col gap-3">
          <CampoSelecao
            id="plano"
            rotulo="Novo plano"
            vazio="Escolha"
            value={planoId}
            onChange={(e) => {
              setPlano(e.target.value);
              const p = planos.find((x) => x.id === e.target.value);
              if (p) setMods((m) => m.slice(0, p.quantidadeModalidades));
            }}
            opcoes={planos.filter((p) => p.id !== planoAtualId).map((p) => ({ valor: p.id, rotulo: `${p.nome} · ${formatarMoeda(p.valorMensal)}` }))}
          />
          {plano && (
            <>
              <fieldset>
                <legend className="text-sm text-muted">Modalidades (até {plano.quantidadeModalidades})</legend>
                {modalidades.map((m) => (
                  <label key={m.id} className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      className="size-5 accent-[var(--accent)]"
                      checked={mods.includes(m.id)}
                      disabled={!mods.includes(m.id) && mods.length >= plano.quantidadeModalidades}
                      onChange={() => setMods(mods.includes(m.id) ? mods.filter((x) => x !== m.id) : [...mods, m.id])}
                    />
                    {m.nome}
                  </label>
                ))}
              </fieldset>
              <SeletorTurmas modalidades={modalidades.filter((m) => mods.includes(m.id))} turmas={turmas} escolhidas={ids} onMudar={setIds} />
              <div className="rounded-lg bg-surface-2 p-3 text-sm">
                <p>
                  {formatarMoeda(valorAtual)} → {formatarMoeda(plano.valorMensal)} · faltam {Math.min(dias, 30)} de 30 dias
                </p>
                <p className="font-semibold">
                  {diferenca > 0 ? `Diferença a cobrar: ${formatarMoeda(diferenca)}` : diferenca < 0 ? `Crédito para o aluno: ${formatarMoeda(-diferenca)}` : "Sem diferença a cobrar"}
                </p>
              </div>
              {diferenca > 0 && (
                <CampoSelecao
                  id="cobrar"
                  rotulo="Como cobrar a diferença"
                  vazio="Escolha"
                  value={cobrarEm}
                  onChange={(e) => setCobrarEm(e.target.value === "pix" ? "pix" : "parcela")}
                  opcoes={[{ valor: "parcela", rotulo: "Somar na próxima parcela" }, { valor: "pix", rotulo: "PIX agora" }]}
                />
              )}
            </>
          )}
          {erro && <p role="alert" className="text-sm text-accent">{erro}</p>}
          <button type="button" disabled={!plano || salvando} className={BOTAO.primario} onClick={confirmar}>
            Confirmar troca
          </button>
        </div>
      </Janela>
    </div>
  );
}
