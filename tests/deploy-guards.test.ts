import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('garde-fous de publication', () => {
  it('vercel.json désactive tout déploiement Git automatique', () => {
    const config = JSON.parse(readFileSync('vercel.json', 'utf8'))
    expect(config.git).toEqual({ deploymentEnabled: false })
  })

  it.skipIf(!existsSync('.git'))('aucun fichier d’environnement ni secret n’est suivi par Git', async () => {
    const { execFileSync } = await import('node:child_process')
    const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n')
    expect(tracked.filter((file) => /(^|\/)\.env(\.|$)|\.pem$|\.p12$|service-?account.*\.json$|\.runtimeconfig\.json$/i.test(file))).toEqual([])
  })
})
