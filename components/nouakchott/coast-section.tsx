import { ImageNote } from '@/components/chronos/primitives'

/**
 * Coupe schématique du littoral de Nouakchott (illustration artistique, non à l'échelle).
 * Elle illustre un fait sourcé : une ville en grande partie sous le niveau de la mer,
 * protégée par un cordon dunaire (Banque mondiale, voir thèmes 01 et 02).
 */
export function CoastSection() {
  return (
    <figure className="min-w-0">
      <svg viewBox="0 0 400 250" className="h-auto w-full" role="img" aria-labelledby="nk-coupe-titre nk-coupe-desc">
        <title id="nk-coupe-titre">Coupe schématique du littoral de Nouakchott</title>
        <desc id="nk-coupe-desc">
          De gauche à droite : l’océan Atlantique, le cordon dunaire qui fait barrage, puis la ville, en grande partie plus basse que le niveau de la mer, au-dessus
          d’une nappe phréatique proche de la surface.
        </desc>
        {/* Niveau de la mer */}
        <line x1="0" y1="110" x2="400" y2="110" stroke="#54E6E7" strokeWidth="1" strokeDasharray="4 5" />
        <text x="398" y="102" textAnchor="end" fontSize="14" fill="#54E6E7">
          niveau de la mer
        </text>
        {/* Océan */}
        {[124, 140, 156].map((y) => (
          <path key={y} d={`M0 ${y} q12 -5 24 0 t24 0 t24 0 t24 0 t24 0`} stroke="#54E6E7" strokeOpacity="0.55" fill="none" strokeWidth="1" />
        ))}
        <text x="4" y="186" fontSize="14" fill="#94A3B8">
          océan
        </text>
        {/* Cordon dunaire */}
        <path d="M118 170 C138 130 150 68 172 62 C194 56 206 120 236 150" stroke="#E9C77B" strokeWidth="1.5" fill="#E9C77B" fillOpacity="0.12" />
        <text x="172" y="46" textAnchor="middle" fontSize="14" fill="#E9C77B">
          cordon dunaire
        </text>
        {/* Ville basse */}
        <line x1="236" y1="150" x2="400" y2="150" stroke="#F4F5F7" strokeWidth="1.5" />
        {[
          [248, 22],
          [276, 34],
          [304, 18],
          [330, 40],
          [362, 26],
        ].map(([x, h]) => (
          <rect key={x} x={x} y={150 - h} width="20" height={h} stroke="#F4F5F7" strokeOpacity="0.7" fill="none" />
        ))}
        <text x="398" y="172" textAnchor="end" fontSize="14" fill="#F4F5F7">
          ville basse
        </text>
        {/* Nappe phréatique */}
        <line x1="236" y1="196" x2="400" y2="196" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 4" />
        <text x="398" y="216" textAnchor="end" fontSize="14" fill="#94A3B8">
          nappe phréatique
        </text>
        {/* Sol */}
        <line x1="0" y1="236" x2="400" y2="236" stroke="#94A3B8" strokeOpacity="0.4" />
      </svg>
      <figcaption className="mt-4 border-t border-white/10 pt-4">
        <ImageNote note="Illustration artistique · schéma non à l’échelle" />
        <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
          D’après la Banque mondiale, Nouakchott se situe en grande partie sous le niveau de la mer, derrière un cordon de dunes (thèmes 01 et 02).
        </p>
      </figcaption>
    </figure>
  )
}
