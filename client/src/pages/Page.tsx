type PageProps = { title: string; description?: string };

export function Page({ title, description }: PageProps) {
  return (
    <section className="mx-auto max-w-4xl">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-red-400">GRAVEYARDE</p>
      <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">{title}</h1>
      {description && <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-400">{description}</p>}
      <div className="mt-10 rounded-2xl border border-neutral-800 bg-grave-panel p-6 text-neutral-400">
        Starter page connected to React Router. Build this feature here.
      </div>
    </section>
  );
}
