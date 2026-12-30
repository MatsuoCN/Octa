import type { Metadata } from "next";
import { Suspense } from "react";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getContatos } from "@/lib/api";
import { formatarData } from "@/lib/formatadores";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { Registrar } from "./Registrar";

export const metadata: Metadata = { title: "Comunicação com o aluno" };

const TIPOS = { mensagem: "Mensagem", ligacao: "Ligação", lembrete: "Lembrete", cobranca: "Cobrança" };

export default function ComunicacaoPage({ params }: PageProps<"/alunos/[id]/comunicacao">) {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/alunos/[id]/comunicacao">["params"] }) {
  const { id } = await params;
  const dados = await Promise.all([getContatos(id), buscarPerfilAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar os contatos." />;
  const [contatos, perfil] = dados;
  const lista = [...contatos].sort((a, b) => b.data.localeCompare(a.data));
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      {pode(perfil, "cobrar_aluno") && <Registrar alunoId={id} />}
      {lista.length === 0 ? (
        <p className="text-muted">Nenhum contato registrado.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {lista.map((c) => (
            <li key={c.id} className="px-4 py-3">
              <p className="text-sm text-muted">
                {TIPOS[c.tipo]} · {formatarData(c.data)}
              </p>
              <p>{c.texto}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
