import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getPartituras } from "@/lib/partituras.functions";
import { PARTITURAS_FIXAS, type Partitura } from "@/lib/partituras";

const partiturasQuery = queryOptions({
  queryKey: ["partituras", "composicoes"],
  queryFn: () => getPartituras(),
  staleTime: 0,
  refetchInterval: 10 * 60_000,
});

export const Route = createFileRoute("/composicoes")({
  staticData: { sitemap: true },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(partiturasQuery);
  },
  errorComponent: () => <ComposicoesContent partituras={PARTITURAS_FIXAS} />,
  notFoundComponent: () => <ComposicoesContent partituras={PARTITURAS_FIXAS} />,
  head: () => ({
    meta: [
      { title: "Composições — Partituras de Wallace Moura" },
      {
        name: "description",
        content:
          "Baixe gratuitamente as partituras das composições do Maestro Wallace Moura: hinos e música litúrgica.",
      },
      { property: "og:title", content: "Composições — Partituras de Wallace Moura" },
      {
        property: "og:description",
        content: "Partituras gratuitas de hinos e música litúrgica do Maestro Wallace Moura.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ComposicoesPage,
});

function CompositionCard({ titulo, url }: { titulo: string; url: string }) {
  return (
    <article className="glass-strong space-y-4 rounded-[2rem] p-6 shadow-xl md:p-8">
      <h2 className="font-serif text-2xl text-ink">{titulo}</h2>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full rounded-2xl bg-ink px-6 py-3 text-center text-sm font-semibold text-primary-foreground shadow-lg transition hover:bg-ink/90"
      >
        Abrir partitura ↗
      </a>
    </article>
  );
}

function ComposicoesPage() {
  const { data } = useSuspenseQuery(partiturasQuery);
  return <ComposicoesContent partituras={data} />;
}

function ComposicoesContent({ partituras }: { partituras: Partitura[] }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden font-sans text-ink antialiased">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-slate-50 via-frost to-sky-100" />
      <div className="pointer-events-none fixed top-1/3 -right-32 -z-10 size-[560px] rounded-full bg-gold/25 blur-[140px]" />

      <main className="mx-auto max-w-3xl px-5 py-16">
        <Link to="/" className="text-sm font-semibold text-slate hover:text-ink">
          ← Maestro Wallace Moura
        </Link>
        <span className="mt-10 block text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Partituras
        </span>
        <h1 className="mt-2 font-serif text-5xl text-ink md:text-6xl">Composições</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-soft">
          Hinos e obras de música litúrgica compostos por Wallace Moura, disponíveis
          gratuitamente para coros, organistas e músicos.
        </p>

        <div className="mt-10 space-y-6">
          {partituras.map((p: { titulo: string; url: string }) => (
            <CompositionCard key={p.url} titulo={p.titulo} url={p.url} />
          ))}
        </div>
      </main>
    </div>
  );
}
