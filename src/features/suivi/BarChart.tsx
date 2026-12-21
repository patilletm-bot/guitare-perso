import type { DayBar } from './stats';

interface Props {
  title: string;
  bars: DayBar[];
  label: (d: Date) => string;
  longLabel: (d: Date) => string;
  /** Ligne d'objectif facultative (en minutes). */
  goal?: number;
}

/** Histogramme d'une seule série en minutes, avec étiquettes d'axe et vue tableau. */
export function BarChart({ title, bars, label, longLabel, goal }: Props) {
  const max = Math.max(1, goal ?? 0, ...bars.map((b) => b.minutes));
  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <div className="chart-plot">
        {goal !== undefined && goal > 0 && (
          <div className="chart-goal" style={{ bottom: `${(goal / max) * 100}%` }}>
            <span>objectif {goal} min</span>
          </div>
        )}
        {bars.map((b) => (
          <div key={b.date.toISOString()} className="chart-col" title={`${longLabel(b.date)} : ${b.minutes} min`} aria-label={`${longLabel(b.date)} : ${b.minutes} minutes`} role="img">
            {b.minutes > 0 && <span className="chart-value">{b.minutes}</span>}
            <div className="chart-bar" style={{ height: `${(b.minutes / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="chart-axis" aria-hidden="true">
        {bars.map((b) => (
          <span key={b.date.toISOString()}>{label(b.date)}</span>
        ))}
      </div>
      <details className="chart-table">
        <summary>Voir en tableau</summary>
        <table>
          <tbody>
            {bars.map((b) => (
              <tr key={b.date.toISOString()}>
                <th scope="row">{longLabel(b.date)}</th>
                <td>{b.minutes} min</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
