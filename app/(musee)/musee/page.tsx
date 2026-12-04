import type { Metadata } from 'next'
import { MuseumHall } from '@/components/hall/museum-hall'

export const metadata: Metadata = { title: 'Le musée' }

export default function Page() {
  return <MuseumHall />
}
