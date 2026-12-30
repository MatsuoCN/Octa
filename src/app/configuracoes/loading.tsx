import { Bloco, Esqueleto } from "@/components/ui/Esqueleto";

export default function CarregandoConfiguracoes() {
  return (
    <>
      <Bloco className="h-8 w-48" />
      <Esqueleto formato="linhas" quantos={3} />
    </>
  );
}
