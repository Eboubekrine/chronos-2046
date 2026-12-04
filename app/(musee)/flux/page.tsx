import type { Metadata } from 'next'
import { TimeStream } from '@/components/timeline/time-stream'

export const metadata: Metadata = { title: 'Chronologie' }

export default function Page() {
  return <TimeStream />
}
