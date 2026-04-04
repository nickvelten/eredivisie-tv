import { providers } from '@/data/providers'

export function ComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-black/5">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b-2 border-accent/10 text-left text-[11px] font-bold uppercase tracking-wider text-muted">
            <th className="px-4 py-3.5">Provider</th>
            <th className="px-4 py-3.5 text-center">Prijs</th>
            <th className="px-4 py-3.5 text-center">Kanalen</th>
            <th className="px-4 py-3.5 text-center hidden sm:table-cell">Type</th>
          </tr>
        </thead>
        <tbody>
          {providers.map((p) => (
            <tr key={p.name} className="border-b border-black/5 transition-colors hover:bg-background">
              <td className="px-4 py-3">
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground hover:text-accent transition-colors">
                  {p.name}
                </a>
              </td>
              <td className="px-4 py-3 text-center font-bold text-accent">{p.price}</td>
              <td className="px-4 py-3 text-center text-muted">{p.channels.length}</td>
              <td className="px-4 py-3 text-center text-muted hidden sm:table-cell">
                {p.name.includes('ESPN.nl') || p.name.includes('GO') ? 'Streaming' : 'Kabel/IPTV'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
