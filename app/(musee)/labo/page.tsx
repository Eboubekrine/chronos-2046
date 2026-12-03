import type { Metadata } from 'next'
import { FutureLab } from '@/components/lab/future-lab'
import { NouakchottMission } from '@/components/lab/nouakchott-mission'

export const metadata: Metadata = { title: 'Future Lab' }

export default function Page() {
  return (
    <>
      <FutureLab />
      <NouakchottMission />
    </>
  )
}
