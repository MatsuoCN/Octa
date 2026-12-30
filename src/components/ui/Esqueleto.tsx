/** Blocos cinza com brilho passando, enquanto os dados carregam (BASE-04). */
export function Bloco({ className = "" }: { className?: string }) {
  return <div className={`esqueleto rounded ${className}`} />;
}

type Formato = "linhas" | "cards" | "tabela";

export function Esqueleto({ formato = "linhas", quantos = 4 }: { formato?: Formato; quantos?: number }) {
  const itens = Array.from({ length: quantos }, (_, i) => i);
  if (formato === "cards") {
    return (
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-busy="true" aria-label="Carregando">
        {itens.map((i) => (
          <Bloco key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }
  return (
    <div
      className="mt-6 flex flex-col gap-3 rounded-xl border border-line bg-surface p-4"
      aria-busy="true"
      aria-label="Carregando"
    >
      {formato === "tabela" && <Bloco className="h-4 w-1/3" />}
      {itens.map((i) => (
        <Bloco key={i} className="h-10" />
      ))}
    </div>
  );
}
