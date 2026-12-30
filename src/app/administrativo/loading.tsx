import { Bloco, Esqueleto } from "@/components/ui/Esqueleto";

export default function CarregandoAdministrativo() {
  return (
    <>
      <Bloco className="h-8 w-48" />
      <Esqueleto formato="linhas" quantos={5} />
    </>
  );
}
