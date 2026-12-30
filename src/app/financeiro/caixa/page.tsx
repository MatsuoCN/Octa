import type { Metadata } from "next";
import { Suspense } from "react";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getCaixaDoDia, getFechamentos, getPagamentos } from "@/lib/api";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { TelaCaixa } from "./Caixa";

export const metadata: Metadata = { title: "Fechamento de caixa" };

export default function CaixaPage() {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Conteudo />
    </Suspense>
  );
}

async function buscar() {
  try {
    return await Promise.all([getCaixaDoDia(), getPagamentos(), getFechamentos(), buscarPerfilAtual()]);
  } catch {
    return null;
  }
}

async function Conteudo() {
  const dados = await buscar();
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar o caixa." />;
  const [caixa, pagamentos, fechamentos, perfil] = dados;
  return (
    <TelaCaixa
      caixa={caixa}
      pagamentos={pagamentos.filter((p) => p.data === caixa.data)}
      fechamentos={fechamentos}
      podeFechar={pode(perfil, "fechar_caixa")}
      podeReabrir={pode(perfil, "reabrir_caixa")}
    />
  );
}
