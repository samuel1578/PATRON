import { homeContent } from '@/lib/content/site'

/**
 * Plan §4.1 #5: a "site board": name plates styled like hoarding signage
 * (navy plate, gold rule), initials as Archivo expanded monograms.
 * Deliberately static and calm.
 */
export function LeadershipSection() {
  const { leadership } = homeContent

  return (
    <section aria-labelledby="team-heading" className="bg-stone py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <h2 id="team-heading" className="font-expanded mb-10 text-4xl font-extrabold tracking-tight md:mb-12 md:text-5xl">
          {leadership.heading}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {leadership.members.map((member) => (
            <li key={member.name} className="flex flex-col bg-navy text-white">
              <span aria-hidden="true" className="h-1 w-full bg-gold" />
              <div className="flex items-start gap-5 p-6">
                <span
                  aria-hidden="true"
                  className="font-expanded flex size-16 shrink-0 items-center justify-center border border-white/25 text-2xl font-extrabold tracking-tight"
                >
                  {member.initials}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-heading text-lg font-bold leading-snug">{member.name}</h3>
                  <p className="text-sm leading-relaxed text-white/75">{member.role}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
