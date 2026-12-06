"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Camera, Check, Pencil, Search } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { Janela } from "@/components/ui/Janela";
import { ehMenorDeIdade, formatarCpfDigitado, formatarTelefoneDigitado, soDigitos } from "@/lib/cadastroAluno";
import {
  GENEROS,
  UFS,
  camposDoAluno,
  cpfEstaMascarado,
  formatarCepDigitado,
  temErrosCadastroCompleto,
  validarCadastroCompleto,
  type CamposCadastroCompleto,
  type ErrosCadastroCompleto,
} from "@/lib/cadastroCompleto";
import { formatarData } from "@/lib/formatadores";
import type { Aluno } from "@/types";
import { consultarCep, salvarCadastroCompleto } from "./actions";

/* ======================================================================
 * Botão "Cadastro" + janela
 * ==================================================================== */

export function CadastroCompleto({ aluno }: { aluno: Aluno }) {
  const [aberta, setAberta] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2"
      >
        <Pencil className="size-4" aria-hidden />
        Cadastro
      </button>
      <Janela aberta={aberta} onFechar={() => setAberta(false)} titulo="Cadastro do aluno" larga>
        {/* Só monta com a janela aberta: cada abertura começa com os dados atuais do aluno. */}
        <FormularioCadastro aluno={aluno} onSalvo={() => setAberta(false)} />
      </Janela>
    </>
  );
}

/* ======================================================================
 * Formulário
 * ==================================================================== */

function FormularioCadastro({ aluno, onSalvo }: { aluno: Aluno; onSalvo: () => void }) {
  const [campos, setCampos] = useState<CamposCadastroCompleto>(() => camposDoAluno(aluno));
  const [erros, setErros] = useState<ErrosCadastroCompleto>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, iniciarSalvar] = useTransition();

  const menor = ehMenorDeIdade(campos.dataNascimento);
  const jaAceitou = !!aluno.termosAceitosEm;

  /** Atualiza um campo e apaga o erro dele (o erro volta, se for o caso, ao salvar). */
  function mudar<K extends keyof CamposCadastroCompleto>(campo: K, valor: CamposCadastroCompleto[K]) {
    setCampos((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => {
      if (!atual[campo]) return atual;
      const resto = { ...atual };
      delete resto[campo];
      return resto;
    });
  }

  function salvar(e: FormEvent) {
    e.preventDefault();
    const errosLocais = validarCadastroCompleto(campos);
    setErros(errosLocais);
    setErroGeral(null);
    if (temErrosCadastroCompleto(errosLocais)) {
      // Leva até o primeiro campo com erro (o formulário é longo).
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    iniciarSalvar(async () => {
      const resultado = await salvarCadastroCompleto(aluno.id, campos);
      if (resultado.tipo === "salvo") onSalvo();
      else if (resultado.tipo === "invalido") setErros(resultado.erros);
      else setErroGeral(resultado.mensagem);
    });
  }

  return (
    <form onSubmit={salvar} noValidate className="flex flex-col gap-6">
      {erroGeral && (
        <p role="alert" className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent">
          {erroGeral}
        </p>
      )}

      <Secao titulo="Foto">
        <FotoAluno nome={campos.nome} />
      </Secao>

      <Secao titulo="Dados pessoais">
        <CampoTexto id="nome" rotulo="Nome completo" autoComplete="name" value={campos.nome} onChange={(e) => mudar("nome", e.target.value)} erro={erros.nome} />
        <Grade>
          <CampoTexto
            id="dataNascimento"
            rotulo="Data de nascimento"
            type="date"
            opcional
            value={campos.dataNascimento}
            onChange={(e) => mudar("dataNascimento", e.target.value)}
            erro={erros.dataNascimento}
          />
          <CampoSelecao
            id="genero"
            rotulo="Gênero"
            vazio="Escolha"
            opcoes={GENEROS.map((g) => ({ valor: g, rotulo: g }))}
            value={campos.genero}
            onChange={(e) => mudar("genero", e.target.value as CamposCadastroCompleto["genero"])}
            erro={erros.genero}
          />
          <CampoTexto
            id="telefone"
            rotulo="WhatsApp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={campos.telefone}
            onChange={(e) => mudar("telefone", formatarTelefoneDigitado(e.target.value))}
            erro={erros.telefone}
          />
          <CampoTexto
            id="email"
            rotulo="E-mail"
            type="email"
            inputMode="email"
            autoComplete="email"
            opcional
            value={campos.email}
            onChange={(e) => mudar("email", e.target.value)}
            erro={erros.email}
          />
        </Grade>
        <div className="flex flex-col gap-1">
          <CampoTexto
            id="cpf"
            rotulo={menor ? "CPF do responsável" : "CPF"}
            inputMode="numeric"
            opcional
            placeholder={cpfEstaMascarado(aluno.cpf) ? aluno.cpf ?? "" : "000.000.000-00"}
            value={campos.cpf}
            onChange={(e) => mudar("cpf", formatarCpfDigitado(e.target.value))}
            erro={erros.cpf}
          />
          {cpfEstaMascarado(aluno.cpf) && !campos.cpf && !erros.cpf && (
            <p className="text-xs text-muted">Já há um CPF guardado. Preencha só se quiser trocar.</p>
          )}
        </div>
      </Secao>

      <SecaoEndereco campos={campos} erros={erros} mudar={mudar} />

      {menor && (
        <Secao titulo="Responsável" descricao="Obrigatório para aluno menor de 18 anos.">
          <CampoTexto
            id="responsavelNome"
            rotulo="Nome do responsável"
            value={campos.responsavelNome}
            onChange={(e) => mudar("responsavelNome", e.target.value)}
            erro={erros.responsavelNome}
          />
          <Grade>
            <CampoTexto
              id="responsavelTelefone"
              rotulo="Telefone do responsável"
              type="tel"
              inputMode="tel"
              value={campos.responsavelTelefone}
              onChange={(e) => mudar("responsavelTelefone", formatarTelefoneDigitado(e.target.value))}
              erro={erros.responsavelTelefone}
            />
            <CampoTexto
              id="responsavelParentesco"
              rotulo="Parentesco"
              opcional
              placeholder="Mãe, pai, avó…"
              value={campos.responsavelParentesco}
              onChange={(e) => mudar("responsavelParentesco", e.target.value)}
            />
          </Grade>
        </Secao>
      )}

      <Secao titulo="Contato de emergência" descricao="Opcional. Se preencher, nome e telefone vão juntos.">
        <Grade>
          <CampoTexto id="emergenciaNome" rotulo="Nome" value={campos.emergenciaNome} onChange={(e) => mudar("emergenciaNome", e.target.value)} erro={erros.emergenciaNome} />
          <CampoTexto
            id="emergenciaTelefone"
            rotulo="Telefone"
            type="tel"
            inputMode="tel"
            value={campos.emergenciaTelefone}
            onChange={(e) => mudar("emergenciaTelefone", formatarTelefoneDigitado(e.target.value))}
            erro={erros.emergenciaTelefone}
          />
        </Grade>
        <CampoTexto
          id="emergenciaParentesco"
          rotulo="Parentesco"
          opcional
          value={campos.emergenciaParentesco}
          onChange={(e) => mudar("emergenciaParentesco", e.target.value)}
        />
      </Secao>

      <Secao titulo="Termos">
        {jaAceitou ? (
          <p className="flex items-center gap-2 text-sm text-ok">
            <Check className="size-4" aria-hidden />
            Termos de uso e política de privacidade aceitos em {formatarData(aluno.termosAceitosEm!)}.
          </p>
        ) : (
          <>
            {/* TODO: apontar para os textos de verdade quando existirem. */}
            <Aceite id="aceiteTermos" marcado={campos.aceiteTermos} onMudar={(v) => mudar("aceiteTermos", v)} erro={erros.aceiteTermos}>
              O aluno (ou o responsável) leu e aceita os <span className="font-semibold">termos de uso</span>.
            </Aceite>
            <Aceite
              id="aceitePrivacidade"
              marcado={campos.aceitePrivacidade}
              onMudar={(v) => mudar("aceitePrivacidade", v)}
              erro={erros.aceitePrivacidade}
            >
              O aluno (ou o responsável) leu e aceita a <span className="font-semibold">política de privacidade</span>.
            </Aceite>
          </>
        )}
      </Secao>

      <button
        type="submit"
        disabled={salvando}
        className="sticky bottom-0 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink shadow-[0_-8px_16px_var(--surface)] hover:brightness-110 disabled:opacity-60"
      >
        {salvando ? "Salvando…" : "Salvar cadastro"}
      </button>
    </form>
  );
}

/* ======================================================================
 * Endereço com busca por CEP
 * ==================================================================== */

interface SecaoEnderecoProps {
  campos: CamposCadastroCompleto;
  erros: ErrosCadastroCompleto;
  mudar: <K extends keyof CamposCadastroCompleto>(campo: K, valor: CamposCadastroCompleto[K]) => void;
}

function SecaoEndereco({ campos, erros, mudar }: SecaoEnderecoProps) {
  const [buscando, iniciarBusca] = useTransition();
  const [avisoCep, setAvisoCep] = useState<string | null>(null);
  // Último CEP buscado: evita buscar de novo o mesmo, mas busca se a pessoa colar outro por cima.
  const ultimoBuscado = useRef(soDigitos(campos.cep));

  function buscar(cep: string) {
    ultimoBuscado.current = soDigitos(cep);
    setAvisoCep(null);
    iniciarBusca(async () => {
      const resultado = await consultarCep(cep);
      if (resultado.tipo === "erro") return setAvisoCep(resultado.mensagem);
      const { logradouro, bairro, cidade, uf } = resultado.endereco;
      mudar("logradouro", logradouro);
      mudar("bairro", bairro);
      mudar("cidade", cidade);
      mudar("uf", uf);
      document.getElementById("numero")?.focus();
    });
  }

  function mudarCep(valor: string) {
    const formatado = formatarCepDigitado(valor);
    mudar("cep", formatado);
    // Busca sozinho quando o CEP fica completo (digitado ou colado) e é diferente do último buscado.
    const digitos = soDigitos(formatado);
    if (digitos.length === 8 && digitos !== ultimoBuscado.current) buscar(formatado);
  }

  return (
    <Secao titulo="Endereço" descricao="Opcional. Digite o CEP para preencher o resto.">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <CampoTexto
            id="cep"
            rotulo="CEP"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            value={campos.cep}
            onChange={(e) => mudarCep(e.target.value)}
            erro={erros.cep}
          />
        </div>
        <button
          type="button"
          onClick={() => buscar(campos.cep)}
          disabled={buscando || soDigitos(campos.cep).length !== 8}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2 disabled:opacity-50 ${erros.cep ? "mb-6" : ""}`}
        >
          <Search className="size-4" aria-hidden />
          {buscando ? "Buscando…" : "Buscar"}
        </button>
      </div>
      {avisoCep && (
        <p role="status" className="text-sm text-muted">
          {avisoCep}
        </p>
      )}
      <CampoTexto id="logradouro" rotulo="Rua" autoComplete="address-line1" value={campos.logradouro} onChange={(e) => mudar("logradouro", e.target.value)} erro={erros.logradouro} />
      <Grade>
        <CampoTexto id="numero" rotulo="Número" value={campos.numero} onChange={(e) => mudar("numero", e.target.value)} erro={erros.numero} />
        <CampoTexto id="complemento" rotulo="Complemento" opcional value={campos.complemento} onChange={(e) => mudar("complemento", e.target.value)} />
        <CampoTexto id="bairro" rotulo="Bairro" opcional value={campos.bairro} onChange={(e) => mudar("bairro", e.target.value)} />
        <CampoTexto id="cidade" rotulo="Cidade" autoComplete="address-level2" value={campos.cidade} onChange={(e) => mudar("cidade", e.target.value)} erro={erros.cidade} />
      </Grade>
      <CampoSelecao
        id="uf"
        rotulo="Estado"
        vazio="Escolha"
        opcoes={UFS.map((uf) => ({ valor: uf, rotulo: uf }))}
        value={campos.uf}
        onChange={(e) => mudar("uf", e.target.value)}
        erro={erros.uf}
      />
    </Secao>
  );
}

/* ======================================================================
 * Foto (só prévia; o envio de verdade fica para depois)
 * ==================================================================== */

const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;

function FotoAluno({ nome }: { nome: string }) {
  const [previa, setPrevia] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  // Libera a memória da prévia anterior quando troca de foto ou fecha a janela.
  useEffect(() => () => void (previa && URL.revokeObjectURL(previa)), [previa]);

  function escolher(arquivo: File | undefined) {
    setAviso(null);
    if (!arquivo) return;
    if (!arquivo.type.startsWith("image/")) return setAviso("Escolha uma imagem (JPG, PNG…).");
    if (arquivo.size > TAMANHO_MAXIMO_FOTO) return setAviso("A foto pode ter no máximo 5 MB.");
    setPrevia(URL.createObjectURL(arquivo));
  }

  return (
    <div className="flex items-center gap-4">
      {previa ? (
        // eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:), não passa pelo otimizador de imagens
        <img src={previa} alt="Prévia da foto do aluno" className="size-16 rounded-full object-cover" />
      ) : (
        <Avatar nome={nome || "?"} />
      )}
      <div className="flex flex-col gap-1">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2 has-focus-visible:outline-2">
          <Camera className="size-4" aria-hidden />
          {previa ? "Trocar foto" : "Escolher foto"}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => escolher(e.target.files?.[0])} />
        </label>
        <p className={`text-xs ${aviso ? "text-accent" : "text-muted"}`}>
          {aviso ?? "Por enquanto é só a prévia: a foto ainda não é salva."}
        </p>
      </div>
    </div>
  );
}

/* ======================================================================
 * Peças de layout
 * ==================================================================== */

function Secao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-1">
        <span className="font-display font-bold">{titulo}</span>
        {descricao && <span className="mt-0.5 block text-xs text-muted">{descricao}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

function Grade({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>;
}

interface AceiteProps {
  id: string;
  marcado: boolean;
  onMudar: (marcado: boolean) => void;
  erro?: string;
  children: ReactNode;
}

function Aceite({ id, marcado, onMudar, erro, children }: AceiteProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
        <input
          id={id}
          type="checkbox"
          checked={marcado}
          onChange={(e) => onMudar(e.target.checked)}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? `${id}-erro` : undefined}
          className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]"
        />
        <span>{children}</span>
      </label>
      {erro && (
        <p id={`${id}-erro`} className="text-sm text-accent">
          {erro}
        </p>
      )}
    </div>
  );
}
