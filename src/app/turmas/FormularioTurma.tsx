"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { Janela } from "@/components/ui/Janela";
import { conflitosDeTurma } from "@/lib/conflitoTurma";
import { DIAS_SEMANA } from "@/lib/turmas";
import type { DiaSemana, Turma } from "@/types";
import { desativar, salvarFormularioTurma, type CamposTurma } from "./formActions";

export interface OpcoesTurma {
  modalidades: { valor: string; rotulo: string }[];
  instrutores: { valor: string; rotulo: string }[];
  salas: { valor: string; rotulo: string }[];
  turmas: Turma[];
}

const VAZIO: CamposTurma = {
  modalidadeId: "",
  diaSemana: "",
  horario: "",
  duracaoMinutos: "60",
  capacidade: "20",
  instrutorId: "",
  sala: "",
};

export function FormularioTurma({ opcoes, turma }: { opcoes: OpcoesTurma; turma?: Turma }) {
  const router = useRouter();
  const [aberta, setAberta] = useState(false);
  const inicial: CamposTurma = turma
    ? {
        ...turma,
        diaSemana: String(turma.diaSemana),
        duracaoMinutos: String(turma.duracaoMinutos),
        capacidade: String(turma.capacidade),
      }
    : VAZIO;
  const [campos, setCampos] = useState(inicial);
  const [tentou, setTentou] = useState(false);
  const [destino, setDestino] = useState("");
  const [falha, setFalha] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  const erro = (chave: keyof CamposTurma) => (tentou && !campos[chave] ? "Preencha este campo." : undefined);
  const conflito =
    campos.diaSemana && campos.horario
      ? conflitosDeTurma(
          {
            id: campos.id,
            diaSemana: Number(campos.diaSemana) as DiaSemana,
            horario: campos.horario,
            duracaoMinutos: Number(campos.duracaoMinutos) || 60,
            sala: campos.sala,
            instrutorId: campos.instrutorId,
          },
          opcoes.turmas,
        )
      : { sala: false, instrutor: false };

  const liga = (chave: keyof CamposTurma) => ({
    id: chave,
    value: campos[chave] ?? "",
    onChange: (e: { target: { value: string } }) => setCampos({ ...campos, [chave]: e.target.value }),
  });

  function salvar() {
    setTentou(true);
    setFalha(null);
    const faltando = Object.entries(campos).some(([, v]) => !v);
    if (faltando || Number(campos.capacidade) < 1 || conflito.sala || conflito.instrutor) return;
    iniciar(async () => {
      const r = await salvarFormularioTurma(campos);
      if (!r.ok) return setFalha(r.mensagem);
      setAberta(false);
    });
  }

  function remover() {
    setFalha(null);
    iniciar(async () => {
      const r = await desativar(turma!.id, destino || null);
      if (!r.ok) return setFalha(r.mensagem);
      router.push("/turmas");
    });
  }

  return (
    <>
      <button
        type="button"
        className={turma ? BOTAO.secundario : BOTAO.primario}
        onClick={() => {
          setCampos(inicial);
          setTentou(false);
          setFalha(null);
          setAberta(true);
        }}
      >
        {turma ? <Pencil className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
        {turma ? "Editar turma" : "Nova turma"}
      </button>
      <Janela aberta={aberta} onFechar={() => setAberta(false)} titulo={turma ? "Editar turma" : "Nova turma"}>
        <form
          noValidate
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            salvar();
          }}
        >
          <CampoSelecao rotulo="Modalidade" vazio="Escolha" opcoes={opcoes.modalidades} erro={erro("modalidadeId")} {...liga("modalidadeId")} />
          <CampoSelecao
            rotulo="Dia da semana"
            vazio="Escolha"
            opcoes={DIAS_SEMANA.map((d) => ({ valor: String(d.dia), rotulo: d.nome }))}
            erro={erro("diaSemana")}
            {...liga("diaSemana")}
          />
          <div className="grid grid-cols-3 gap-2">
            <CampoTexto rotulo="Horário" type="time" erro={erro("horario")} {...liga("horario")} />
            <CampoTexto rotulo="Minutos" type="number" min={15} erro={erro("duracaoMinutos")} {...liga("duracaoMinutos")} />
            <CampoTexto rotulo="Vagas" type="number" min={1} erro={erro("capacidade")} {...liga("capacidade")} />
          </div>
          <CampoSelecao
            rotulo="Instrutor"
            vazio="Escolha"
            opcoes={opcoes.instrutores}
            erro={conflito.instrutor ? "Este instrutor já tem aula nesse horário." : erro("instrutorId")}
            {...liga("instrutorId")}
          />
          <CampoSelecao
            rotulo="Sala"
            vazio="Escolha"
            opcoes={opcoes.salas}
            erro={conflito.sala ? "A sala já tem aula nesse horário." : erro("sala")}
            {...liga("sala")}
          />
          {falha && (
            <p role="alert" className="text-sm text-accent">
              {falha}
            </p>
          )}
          <button type="submit" disabled={salvando} className={BOTAO.primario}>
            Salvar
          </button>
        </form>
        {turma && (
          <div className="flex flex-col gap-2 border-t border-line pt-4">
            {turma.ocupacao > 0 && (
              <CampoSelecao
                id="destino"
                rotulo="Para onde vão os alunos?"
                vazio="Escolha a turma"
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                opcoes={opcoes.turmas
                  .filter((t) => t.id !== turma.id && t.modalidadeId === turma.modalidadeId)
                  .map((t) => ({ valor: t.id, rotulo: `${DIAS_SEMANA[t.diaSemana].nome} ${t.horario}` }))}
              />
            )}
            <button type="button" disabled={salvando} onClick={remover} className={BOTAO.secundario}>
              Desativar turma
            </button>
          </div>
        )}
      </Janela>
    </>
  );
}
