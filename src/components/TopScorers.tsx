import { TopScorer, TopAssister } from '@/data/types'

export function TopScorers({
  topScorers,
  topAssisters,
}: {
  topScorers: TopScorer[]
  topAssisters: TopAssister[]
}) {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 space-y-10">
      <div>
        <h1 className="mb-6 text-2xl font-extrabold text-foreground">Topscorers</h1>
        {topScorers.length === 0 ? (
          <p className="text-sm text-muted">Topscorers niet beschikbaar.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-accent/10 text-left text-[11px] font-bold uppercase tracking-wider text-muted">
                  <th className="px-4 py-3.5 w-8">#</th>
                  <th className="px-4 py-3.5">Speler</th>
                  <th className="px-4 py-3.5 text-center">Doelpunten</th>
                  <th className="px-4 py-3.5 text-center hidden sm:table-cell">Wedstrijden</th>
                </tr>
              </thead>
              <tbody>
                {topScorers.map((player) => (
                  <tr
                    key={player.position}
                    className="border-b border-black/5 transition-colors hover:bg-background"
                  >
                    <td className="px-4 py-3 font-bold text-muted">{player.position}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-foreground">
                        {player.flag && <span className="mr-2">{player.flag}</span>}
                        {player.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-base font-extrabold text-foreground">
                      {player.goals}
                    </td>
                    <td className="px-4 py-3 text-center text-muted hidden sm:table-cell">
                      {player.matches}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-6 text-2xl font-extrabold text-foreground">Meeste Assists</h2>
        {topAssisters.length === 0 ? (
          <p className="text-sm text-muted">Assists niet beschikbaar.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-accent/10 text-left text-[11px] font-bold uppercase tracking-wider text-muted">
                  <th className="px-4 py-3.5 w-8">#</th>
                  <th className="px-4 py-3.5">Speler</th>
                  <th className="px-4 py-3.5 text-center">Assists</th>
                  <th className="px-4 py-3.5 text-center hidden sm:table-cell">Wedstrijden</th>
                </tr>
              </thead>
              <tbody>
                {topAssisters.map((player) => (
                  <tr
                    key={player.position}
                    className="border-b border-black/5 transition-colors hover:bg-background"
                  >
                    <td className="px-4 py-3 font-bold text-muted">{player.position}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-foreground">
                        {player.flag && <span className="mr-2">{player.flag}</span>}
                        {player.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-base font-extrabold text-foreground">
                      {player.assists}
                    </td>
                    <td className="px-4 py-3 text-center text-muted hidden sm:table-cell">
                      {player.matches}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
