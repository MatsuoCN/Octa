import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ExigePermissao } from "@/components/Permissao";
import { VoltarAsConfiguracoes } from "../Voltar";
import { Assistente } from "./Assistente";

export const metadata: Metadata = { title: "Importar dados" };

export default function ImportarPage() {
  return (
    <ExigePermissao acao="importar_dados">
      <VoltarAsConfiguracoes />
      <PageHeader titulo="Importar da NextFit" descricao="Cinco passos. Nada é gravado antes do último." />
      <Assistente />
    </ExigePermissao>
  );
}
