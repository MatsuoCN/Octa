import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { PageHeader } from "@/components/PageHeader";
import { ExigePermissao } from "@/components/Permissao";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { ACOES, pode, ROTULOS_ACAO } from "@/lib/permissoes";
import type { PerfilAcesso } from "@/types";
import { VoltarAoAdministrativo } from "../Voltar";
import { Matriz } from "./Matriz";

export const metadata: Metadata = { title: "Perfil de acesso" };

const PERFIS: [PerfilAcesso, string][] = [
  ["dono", "Dono"],
  ["gestor", "Gestor"],
  ["instrutor", "Instrutor"],
  ["recepcao", "Recepção"],
];

export default function PermissoesPage() {
  return (
    <ExigePermissao acao="gerenciar_usuarios">
      <VoltarAoAdministrativo />
      <PageHeader titulo="Perfil de acesso" descricao="O que cada perfil pode ver e fazer. O Dono sempre pode tudo." />
      <Suspense fallback={<Esqueleto formato="tabela" />}>
        <Conteudo />
      </Suspense>
    </ExigePermissao>
  );
}

async function Conteudo() {
  await connection();
  return (
    <Matriz
      linhas={ACOES.map((acao) => ({
        acao,
        rotulo: ROTULOS_ACAO[acao],
        marcas: PERFIS.map(([perfil, rotulo]) => ({ perfil, rotulo, pode: pode(perfil, acao) })),
      }))}
    />
  );
}
