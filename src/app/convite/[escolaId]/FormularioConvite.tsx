"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/Campo";
import {
  CAMPOS_VAZIOS,
  ehMenorDeIdade,
  formatarCpfDigitado,
  formatarTelefoneDigitado,
  type CamposCadastro,
  type ErrosCadastro,
} from "@/lib/cadastroAluno";
import { enviarConvite } from "./actions";

export function FormularioConvite({ escolaId }: { escolaId: string }) {
  const [campos, setCampos] = useState<CamposCadastro>(CAMPOS_VAZIOS);
  const [erros, setErros] = useState<ErrosCadastro>({});
  const [aceite, setAceite] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [salvando, iniciar] = useTransition();
  const mudar = (campo: keyof CamposCadastro, mascara?: (v: string) => string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setCampos((c) => ({ ...c, [campo]: mascara ? mascara(e.target.value) : e.target.value }));

  if (enviado) return <p role="status" className="rounded-xl bg-ok-soft p-4 font-semibold text-ok">Cadastro enviado. A escola vai conferir e falar com você.</p>;

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!aceite) return setMensagem("Aceite o uso dos dados para enviar.");
        setMensagem(null);
        iniciar(async () => {
          const r = await enviarConvite(escolaId, campos);
          if (r.ok) return setEnviado(true);
          setErros(r.erros ?? {});
          setMensagem(r.mensagem ?? null);
        });
      }}
    >
      <CampoTexto id="nome" rotulo="Nome completo" autoComplete="name" value={campos.nome} onChange={mudar("nome")} erro={erros.nome} />
      <CampoTexto id="telefone" rotulo="WhatsApp" type="tel" inputMode="tel" value={campos.telefone} onChange={mudar("telefone", formatarTelefoneDigitado)} erro={erros.telefone} />
      <CampoTexto id="dataNascimento" rotulo="Nascimento" type="date" value={campos.dataNascimento} onChange={mudar("dataNascimento")} erro={erros.dataNascimento} />
      {ehMenorDeIdade(campos.dataNascimento) && (
        <>
          <CampoTexto id="responsavelNome" rotulo="Nome do responsável" value={campos.responsavelNome} onChange={mudar("responsavelNome")} erro={erros.responsavelNome} />
          <CampoTexto id="responsavelTelefone" rotulo="Telefone do responsável" type="tel" value={campos.responsavelTelefone} onChange={mudar("responsavelTelefone", formatarTelefoneDigitado)} erro={erros.responsavelTelefone} />
        </>
      )}
      <CampoTexto id="cpf" rotulo="CPF" opcional inputMode="numeric" value={campos.cpf} onChange={mudar("cpf", formatarCpfDigitado)} erro={erros.cpf} />
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" className="size-5 accent-[var(--accent)]" checked={aceite} onChange={(e) => setAceite(e.target.checked)} />
        Aceito que a escola use estes dados para o meu cadastro.
      </label>
      {mensagem && <p role="alert" className="text-sm text-accent">{mensagem}</p>}
      <button type="submit" disabled={salvando} className={BOTAO.primario}>
        {salvando ? "Enviando…" : "Enviar cadastro"}
      </button>
    </form>
  );
}
