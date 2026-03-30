import { useState } from 'react'
import SpainMap from './components/SpainMap'
import Legend from './components/Legend'
import electionResults from './data/electionResults.json'
import styles from './App.module.css'

export default function App() {
  const [hoveredProvince, setHoveredProvince] = useState(null)

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>Elecciones Generales España</h1>
        <p className={styles.subtitle}>26 de junio de 2016 · Partido ganador por provincia</p>
      </header>

      <main className={styles.main}>
        <div className={styles.mapWrapper}>
          <SpainMap
            results={electionResults}
            onProvinceHover={setHoveredProvince}
            hoveredProvince={hoveredProvince}
          />
          {hoveredProvince && (
            <div className={styles.tooltip}>
              <div
                className={styles.tooltipParty}
                style={{ borderLeftColor: hoveredProvince.color }}
              >
                <span className={styles.tooltipSiglas}>{hoveredProvince.winningParty}</span>
                <span className={styles.tooltipName}>{hoveredProvince.winningPartyName}</span>
              </div>
              <div className={styles.tooltipProvince}>{hoveredProvince.provinceName}</div>
              <div className={styles.tooltipVotes}>
                {hoveredProvince.percentage}% de los votos
              </div>
            </div>
          )}
        </div>

        <Legend results={electionResults} />
      </main>
    </div>
  )
}
