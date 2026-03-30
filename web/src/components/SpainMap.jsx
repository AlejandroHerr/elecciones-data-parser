import { useMemo } from 'react'
import { ComposableMap, Geographies, Geography } from 'react-simple-maps'
import styles from './SpainMap.module.css'

// Using the click_that_hood Spain provinces GeoJSON
const GEO_URL =
  'https://raw.githubusercontent.com/codeforgermany/click_that_hood/main/public/data/spain-provinces.geojson'

// Canary Islands provinces use a separate inset
const CANARY_PROVINCE_CODES = ['35', '38']

// Projection for mainland Spain + Balearic Islands
const MAINLAND_PROJECTION_CONFIG = {
  scale: 2600,
  center: [-3, 40],
}

// Projection for Canary Islands inset
const CANARY_PROJECTION_CONFIG = {
  scale: 1500,
  center: [-15.5, 28.3],
}

function normalize(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// Aliases to handle differences between election data names and GeoJSON names
const GEO_NAME_ALIASES = {
  guipuzcoa: 'gipuzkoa',
  vizcaya: 'bizkaia',
  baleares: 'illes balears',
  'islas baleares': 'illes balears',
  gerona: 'girona',
  lerida: 'lleida',
  orense: 'ourense',
  'la coruna': 'a coruna',
  alava: 'araba / alava',
  'araba/alava': 'araba / alava',
}

function buildLookup(results) {
  const lookup = {}
  for (const r of results) {
    const norm = normalize(r.provinceName)
    lookup[norm] = r
    // For dual names like "Alicante / Alacant", also index each part
    if (r.provinceName.includes('/')) {
      for (const part of r.provinceName.split('/')) {
        lookup[normalize(part.trim())] = r
      }
    }
  }
  return lookup
}

function findResult(geoName, lookup) {
  if (!geoName) return null
  const norm = normalize(geoName)
  if (lookup[norm]) return lookup[norm]
  // Try GeoJSON name alias → election name
  const alias = GEO_NAME_ALIASES[norm]
  if (alias && lookup[alias]) return lookup[alias]
  return null
}

export default function SpainMap({ results, onProvinceHover, hoveredProvince }) {
  const lookup = useMemo(() => buildLookup(results), [results])

  const renderGeographies = (isCanary) => (
    <Geographies geography={GEO_URL}>
      {({ geographies }) =>
        geographies
          .filter((geo) => {
            const name = geo.properties?.name || ''
            const result = findResult(name, lookup)
            if (!result) return !isCanary
            const isCanaryProvince = CANARY_PROVINCE_CODES.includes(result.provinceCode)
            return isCanary ? isCanaryProvince : !isCanaryProvince
          })
          .map((geo) => {
            const name = geo.properties?.name || ''
            const result = findResult(name, lookup)
            const isHovered = hoveredProvince?.provinceName === result?.provinceName
            return (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill={result?.color || '#2a2d3a'}
                stroke="#0f1117"
                strokeWidth={0.8}
                style={{
                  default: { opacity: 1, outline: 'none' },
                  hover: { opacity: 0.85, outline: 'none', cursor: 'pointer' },
                  pressed: { outline: 'none' },
                }}
                onMouseEnter={() => result && onProvinceHover(result)}
                onMouseLeave={() => onProvinceHover(null)}
              />
            )
          })
      }
    </Geographies>
  )

  return (
    <div className={styles.container}>
      {/* Main map: mainland + Balearic Islands */}
      <ComposableMap
        projection="geoMercator"
        projectionConfig={MAINLAND_PROJECTION_CONFIG}
        width={820}
        height={620}
        className={styles.mainMap}
      >
        {renderGeographies(false)}
      </ComposableMap>

      {/* Canary Islands inset */}
      <div className={styles.canaryInset}>
        <span className={styles.insetLabel}>Islas Canarias</span>
        <ComposableMap
          projection="geoMercator"
          projectionConfig={CANARY_PROJECTION_CONFIG}
          width={220}
          height={130}
        >
          {renderGeographies(true)}
        </ComposableMap>
      </div>
    </div>
  )
}
