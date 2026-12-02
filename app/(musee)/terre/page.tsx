import type { Metadata } from 'next'
import { EarthExplorer } from '@/components/earth/earth-explorer'

export const metadata: Metadata = { title: 'Terre 2046' }

export default function Page() {
  return <EarthExplorer />
}
