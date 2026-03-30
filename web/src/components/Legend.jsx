import styles from './Legend.module.css'

export default function Legend({ results }) {
  // Aggregate parties that won at least one province
  const parties = []
  const seen = new Set()

  for (const r of results) {
    const key = r.winningParty
    if (!seen.has(key)) {
      seen.add(key)
      const count = results.filter((x) => x.winningParty === key).length
      parties.push({
        siglas: r.winningParty,
        name: r.winningPartyName,
        color: r.color,
        count,
      })
    }
  }

  parties.sort((a, b) => b.count - a.count)

  return (
    <div className={styles.legend}>
      <h3 className={styles.title}>Partido ganador por provincia</h3>
      <ul className={styles.list}>
        {parties.map((p) => (
          <li key={p.siglas} className={styles.item}>
            <span
              className={styles.swatch}
              style={{ background: p.color }}
            />
            <span className={styles.siglas}>{p.siglas}</span>
            <span className={styles.name}>{p.name}</span>
            <span className={styles.count}>{p.count} {p.count === 1 ? 'prov.' : 'prov.'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
