import { ChevronDown, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SePuder } from "@/components/Permissao";
import { Avatar } from "@/components/ui/Avatar";
import { ChipModalidade } from "@/components/ui/ChipModalidade";
import { EtiquetaStatus } from "@/components/ui/EtiquetaStatus";
import { IdadeAluno } from "@/components/IdadeAluno";
import type { ModalidadeResumida } from "@/lib/alunos";
import { cpfMascarado, generoExibido, linkWhatsApp } from "@/lib/perfilAluno";
import type { Aluno } from "@/types";
import { Conferir } from "./Conferir";
import { CadastroCompleto } from "./cadastro/CadastroCompleto";

interface CabecalhoPerfilProps {
  aluno: Aluno;
  modalidades: ModalidadeResumida[];
}

export function CabecalhoPerfil({ aluno, modalidades }: CabecalhoPerfilProps) {
  const genero = generoExibido(aluno.genero);

  return (
    <header className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 md:flex-row md:items-start md:justify-between md:p-5">
      <div className="flex min-w-0 items-start gap-4">
        {/* Foto ainda não existe no cadastro: por enquanto, as iniciais. */}
        <Avatar nome={aluno.nome} cor={modalidades[0]?.cor} verificado={aluno.verificado} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="font-display text-2xl font-bold tracking-tight text-balance">{aluno.nome}</h1>
            <EtiquetaStatus status={aluno.status} />
            {aluno.conferir && <Conferir alunoId={aluno.id} />}
          </div>
          <p className="mt-1 flex flex-wrap gap-x-2 text-sm text-muted">
            <IdadeAluno dataNascimento={aluno.dataNascimento} />
            {genero && <Separado>{genero}</Separado>}
            {aluno.cpf && <Separado>CPF {cpfMascarado(aluno.cpf)}</Separado>}
          </p>
          {modalidades.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {modalidades.map((m) => (
                <ChipModalidade key={m.id} nome={m.nome} cor={m.cor} />
              ))}
            </div>
          )}
        </div>
      </div>
      <AcoesPerfil aluno={aluno} />
    </header>
  );
}

function Separado({ children }: { children: ReactNode }) {
  return (
    <>
      <span aria-hidden>·</span>
      <span className="whitespace-nowrap">{children}</span>
    </>
  );
}

/* ---------- Botões ---------- */

const CLASSE_BOTAO =
  "inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2";

function AcoesPerfil({ aluno }: { aluno: Aluno }) {
  const whatsapp = linkWhatsApp(aluno.telefone);

  return (
    <div className="flex flex-wrap gap-2 md:shrink-0 md:justify-end">
      {/* Cadastro completo (ALUNOS-04): só para quem pode editar aluno (BASE-06). */}
      <SePuder acao="editar_aluno">
        <CadastroCompleto aluno={aluno} />
      </SePuder>

      {whatsapp ? (
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={CLASSE_BOTAO}>
          <MessageCircle className="size-4" aria-hidden />
          WhatsApp
        </a>
      ) : (
        <button type="button" disabled title="Telefone inválido" className={`${CLASSE_BOTAO} opacity-60`}>
          <MessageCircle className="size-4" aria-hidden />
          WhatsApp
        </button>
      )}

      <SePuder acao="editar_aluno">
        <details className="group relative">
          <summary className={`${CLASSE_BOTAO} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
            Mais ações
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-line bg-surface p-1 shadow-lg">
            {["Trancar matrícula", "Encerrar matrícula"].map((rotulo) => (
              <li key={rotulo}>
                <Link href={`/alunos/${aluno.id}/contratos`} className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-surface-2">
                  {rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </SePuder>
    </div>
  );
}

export function CabecalhoPerfilCarregando() {
  return (
    <div className="rounded-xl border border-line bg-surface p-5" aria-busy="true" aria-label="Carregando aluno">
      <div className="flex items-start gap-4">
        <div className="size-12 animate-pulse rounded-full bg-line" />
        <div className="flex-1">
          <div className="h-7 w-56 animate-pulse rounded bg-line" />
          <div className="mt-2 h-4 w-40 animate-pulse rounded bg-line" />
        </div>
      </div>
    </div>
  );
}
