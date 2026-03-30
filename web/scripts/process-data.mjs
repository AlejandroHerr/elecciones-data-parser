import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const assetsDir = path.join(__dirname, '../../assets')
const outputFile = path.join(__dirname, '../src/data/electionResults.json')

async function processData() {
  const files = await fs.readdir(assetsDir)
  const results = []

  for (const file of files) {
    if (!file.endsWith('.json')) continue

    const data = JSON.parse(await fs.readFile(path.join(assetsDir, file), 'utf8'))

    if (data.TipoAmbitoPantalla !== 6) continue

    const codcir = data.desgloseAmbito?.CODCIR
    if (!codcir || codcir === '999') continue

    // CODCIR is {province_code}{trailing_9}, e.g. "049" = province 04
    const provinceCodeNum = Math.floor(parseInt(codcir) / 10)
    const provinceCode = provinceCodeNum.toString().padStart(2, '0')

    const parties = (data.ListaPartidos || []).filter(
      (p) => p.CodigoPartido !== '0000' && p.VotosNumerico > 0
    )

    if (parties.length === 0) continue

    const winner = parties.reduce((max, p) =>
      p.VotosNumerico > max.VotosNumerico ? p : max
    )

    // Fix malformed color hex codes (e.g. "##FFFFFF")
    const rawColor = winner.ColorHexa || '#cccccc'
    const color =
      /^#[0-9A-Fa-f]{6}$/.test(rawColor) ? rawColor : '#cccccc'

    results.push({
      provinceCode,
      provinceName: data.Ambito,
      winningParty: winner.SiglasPartido,
      winningPartyName: winner.NombrePartido,
      color,
      votes: winner.VotosNumerico,
      percentage: winner.PorcentajeVotos,
      totalVoters: parseInt(
        (data.datosAmpliados?.Votantes || '0').replace(/\./g, '')
      ),
    })
  }

  results.sort((a, b) => a.provinceCode.localeCompare(b.provinceCode))

  await fs.mkdir(path.dirname(outputFile), { recursive: true })
  await fs.writeFile(outputFile, JSON.stringify(results, null, 2))

  console.log(`Processed ${results.length} provinces:`)
  results.forEach((r) =>
    console.log(`  [${r.provinceCode}] ${r.provinceName}: ${r.winningParty} (${r.color})`)
  )
}

processData().catch(console.error)
