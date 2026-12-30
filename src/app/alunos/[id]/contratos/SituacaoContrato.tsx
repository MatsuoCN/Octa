"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { Janela } from "@/components/ui/Janela";
import type { AcaoContrato } from "@/lib/api";
import { mudar } from "./actions";

interface Props {
  alunoId: string;
  trancado: boolean;
  motivos: string[];
  hoje: string;
}

export function SituacaoContrato({ alunoId, trancado, motivos, hoje }: Props) {
  const [janela, setJanela] = useState<"trancar" | "encerrar" | "reativar" | null>(null);
  const [motivo, setMotivo] = useState("");
  const [inicio, setInicio] = useState(hoje);
  const [fim, setFim] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  function enviar(acao: AcaoContrato) {
    setErro(null);
    iniciar(async () => {
      const r = await mudar(alunoId, acao);
      if (r.ok) setJanela(null);
      else setErro(r.mensagem);
    });
  }

  function abrir(qual: "trancar" | "encerrar" | "reativar") {
    setMotivo("");
    setErro(null);
    setJanela(qual);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {trancado ? (
        <button type="button" className={BOTAO.primario} onClick={() => abrir("reativar")}>
          Reativar
        </button>
      ) : (
        <button type="button" className={BOTAO.secundario} onClick={() => abrir("trancar")}>
          Trancar
        </button>
      )}
      <button type="button" className={BOTAO.secundario} onClick={() => abrir("encerrar")}>
        Encerrar
      </button>
      {erro && !janela && <p role="alert" className="text-sm text-accent">{erro}</p>}

      <Janela aberta={janela !== null} onFechar={() => setJanela(null)} titulo={janela === "trancar" ? "Trancar matrícula" : janela === "reativar" ? "Reativar matrícula" : "Encerrar contrato"}>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            enviar(
              janela === "trancar"
                ? { tipo: "trancar", motivo, inicio, fim }
                : janela === "reativar"
                  ? { tipo: "reativar", aPartirDe: inicio }
                  : { tipo: "encerrar", motivo },
            );
          }}
        >
          {janela === "reativar" ? (
            <>
              <CampoTexto id="inicio" rotulo="Voltar a cobrar a partir de" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} required />
              <p className="text-sm text-muted">As mensalidades canceladas que vencem a partir dessa data voltam a valer.</p>
            </>
          ) : janela === "trancar" ? (
            <>
              <CampoTexto id="motivo" rotulo="Motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} required />
              <CampoTexto id="inicio" rotulo="Início" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} required />
              <CampoTexto id="fim" rotulo="Fim" type="date" value={fim} min={inicio} onChange={(e) => setFim(e.target.value)} required />
              <p className="text-sm text-muted">As mensalidades que vencem no período são canceladas.</p>
            </>
          ) : (
            <>
              <CampoSelecao id="motivo" rotulo="Motivo" vazio="Escolha" value={motivo} onChange={(e) => setMotivo(e.target.value)} opcoes={motivos.map((m) => ({ valor: m, rotulo: m }))} />
              <p className="text-sm text-muted">As mensalidades futuras são canceladas e o aluno sai das turmas.</p>
            </>
          )}
          {erro && <p role="alert" className="text-sm text-accent">{erro}</p>}
          <button type="submit" disabled={salvando || (janela !== "reativar" && !motivo)} className={BOTAO.primario}>
            Confirmar
          </button>
        </form>
      </Janela>
    </div>
  );
}
