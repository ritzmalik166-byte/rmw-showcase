import { clients, stats } from "../data/home";

export function ClientsSection() {
  return (
    <section className="gutter section-space bg-mist">
      <div className="grid gap-14 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="heading-xl">Who we work with</h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 font-display text-xl font-medium sm:grid-cols-3 md:text-2xl">
            {clients.map((client) => (
              <li key={client}>{client}</li>
            ))}
          </ul>
        </div>
        <dl className="grid content-end gap-6 md:col-span-4 md:col-start-9">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline justify-between gap-6">
              <dt className="text-muted">{stat.label}</dt>
              <dd className="font-display text-4xl font-semibold tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
