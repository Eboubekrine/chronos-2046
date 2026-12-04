import type { Metadata } from 'next'
import { NouakchottExhibition } from '@/components/nouakchott/nouakchott-exhibition'

export const metadata: Metadata = {
  title: 'Les villes de demain',
  description:
    'Exposition sur les villes durables et résilientes. Étude de cas : Nouakchott en 2046, un futur préoccupant et un futur résilient, à partir de constats sourcés sur le climat, le littoral, l’eau, l’énergie, les transports, les déchets, la ville et le numérique.',
}

export default function Page() {
  return <NouakchottExhibition />
}
