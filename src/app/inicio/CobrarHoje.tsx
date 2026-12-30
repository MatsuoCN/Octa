import type { ReactNode } from "react";
import { ErroAoCarregar } from "@/components/ui/Erro";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BotaoCobrar } from "@/components/BotaoCobrar";
import { Avatar } from "@/components/ui/Avatar";
import { caminhoPerfil } from "@/lib/alunos";
import { getAlunos, getContratos, getEscolaAtual, getParcelas, getPlanos, getTemplates } from "@/lib/api";
import { montarAlunosParaCobrar, type AlunoParaCobrar } from "@/lib/cobrarHoje";
import { primeiroNome } from "@/lib/inicio";
import { linkDePagamento, preencher, whatsappComTexto } from "@/lib/mensagens";
import { formatarData, formatarMoeda, pluralizar } from "@/lib/formatadores";
import { CAMINHO_PARCELAS_ATRASADAS } from "@/lib/inicio";

async function buscarDados() {
  try {
    const [parcelas, alunos, contratos, planos, escola, templates] = await Promise.all([
      getParcelas({ situacao: "atrasada" }),
      getAlunos(),
      getContratos(),
      getPlanos({ todos: true }),
      getEscolaAtual(),
      getTemplates(),
    ]);
    const modelo = templates.find((t) => t.tipo === "cobranca")?.texto ?? "";
    const itens = montarAlunosParaCobrar(parcelas, alunos, contratos, planos).map((item) => ({
      ...item,
      mensagem: preencher(modelo, {
        nome: primeiroNome(item.nome),
        valor: formatarMoeda(item.valorEmAtraso),
        vencimento: formatarData(item.vencimento),
        link: linkDePagamento(parcelas.find((p) => p.alunoId === item.alunoId)!.id),
        escola: escola.nome,
      }),
    }));
    return { itens };
  } catch {
    return null;
  }
}

/** Bloco "Cobrar hoje" do Início (INICIO-04). Precisa ficar dentro de um <Suspense>. */
export async function CobrarHoje() {
  const dados = await buscarDados();

  if (!dados) {
    return (
      <Moldura>
        <ErroAoCarregar mensagem="Não foi possível carregar as cobranças." />
      </Moldura>
    );
  }

  return (
    <Moldura quantidade={dados.itens.length}>
      {dados.itens.length === 0 ? (
        <p className="p-6 text-center text-sm text-muted">Nenhum aluno em atraso</p>
      ) : (
        <ul className="divide-y divide-line">
          {dados.itens.map((item) => (
            <LinhaCobranca key={item.alunoId} item={item} />
          ))}
        </ul>
      )}
    </Moldura>
  );
}

function Moldura({ quantidade, children }: { quantidade?: number; children: ReactNode }) {
  return (
    <section aria-labelledby="titulo-cobrar-hoje" className="mt-6 rounded-xl border border-line bg-surface">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h2 id="titulo-cobrar-hoje" className="font-display text-lg font-bold">
          Cobrar hoje
          {quantidade !== undefined && quantidade > 0 && (
            <span className="ml-2 text-sm font-normal text-muted">{pluralizar(quantidade, "aluno", "alunos")}</span>
          )}
        </h2>
        <Link
          href={CAMINHO_PARCELAS_ATRASADAS}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent hover:underline"
        >
          Ver todos
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </header>
      {children}
    </section>
  );
}

function LinhaCobranca({ item }: { item: AlunoParaCobrar & { mensagem: string } }) {
  const whatsapp = whatsappComTexto(item.telefone, item.mensagem);

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Avatar nome={item.nome} tamanho="sm" />
      <div className="min-w-0 flex-1">
        <Link href={caminhoPerfil(item.alunoId)} className="block truncate font-semibold hover:underline">
          {item.nome}
        </Link>
        <p className="truncate text-sm text-muted">
          {item.quantidadeParcelas > 1 ? `${item.quantidadeParcelas} parcelas · desde ` : "Venceu em "}
          {formatarData(item.vencimento)}
          {item.planoNome && ` · ${item.planoNome}`}
        </p>
      </div>
      <p className="shrink-0 font-semibold text-accent tabular-nums">{formatarMoeda(item.valorEmAtraso)}</p>
      <BotaoCobrar alunoId={item.alunoId} href={whatsapp} texto={item.mensagem} soIconeNoCelular />
    </li>
  );
}

export function CobrarHojeCarregando() {
  return (
    <div className="mt-6 rounded-xl border border-line bg-surface" aria-busy="true" aria-label="Carregando cobranças">
      <div className="border-b border-line px-4 py-4">
        <div className="h-5 w-32 animate-pulse rounded bg-line" />
      </div>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-line px-4 py-4 last:border-b-0">
          <div className="size-9 animate-pulse rounded-full bg-line" />
          <div className="h-8 flex-1 animate-pulse rounded bg-line" />
        </div>
      ))}
    </div>
  );
}
