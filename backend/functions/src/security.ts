import { createHash } from 'node:crypto'
import { getAppCheck } from 'firebase-admin/app-check'
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth'
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore'
import type { Request } from 'express'
import { COLLECTIONS } from './constants.js'
import { ApiError } from './errors.js'

export type Identity = { uid?: string; appId?: string; key: string }

function bearer(req: Request) {
  const value = req.header('authorization')
  return value?.startsWith('Bearer ') ? value.slice(7) : undefined
}

export async function optionalUser(req: Request): Promise<DecodedIdToken | undefined> {
  const token = bearer(req)
  if (!token) return undefined
  try { return await getAuth().verifyIdToken(token, true) } catch { throw new ApiError(401, 'invalid_auth', 'Authentification invalide.') }
}

export async function requireAppCheck(req: Request) {
  if ((process.env.GCLOUD_PROJECT ?? '').startsWith('demo-') || process.env.FUNCTIONS_EMULATOR === 'true') return { appId: 'demo' }
  const token = req.header('x-firebase-appcheck')
  if (!token) throw new ApiError(401, 'app_check_required', 'Vérification de l’application requise.')
  try { return await getAppCheck().verifyToken(token) } catch { throw new ApiError(401, 'invalid_app_check', 'Vérification de l’application invalide.') }
}

export async function identity(req: Request, appCheckRequired: boolean): Promise<Identity> {
  const [user, app] = await Promise.all([optionalUser(req), appCheckRequired ? requireAppCheck(req) : Promise.resolve(undefined)])
  const remote = req.ip || req.socket.remoteAddress || 'unknown'
  const digest = createHash('sha256').update(`${user?.uid ?? 'guest'}:${app?.appId ?? 'none'}:${remote}`).digest('hex')
  return { uid: user?.uid, appId: app?.appId, key: digest }
}

export async function requireModerator(req: Request) {
  const user = await optionalUser(req)
  if (!user) throw new ApiError(401, 'auth_required', 'Authentification requise.')
  await requireAppCheck(req)
  const snapshot = await getFirestore().collection(COLLECTIONS.moderators).doc(user.uid).get()
  if (!snapshot.exists || snapshot.data()?.active !== true) throw new ApiError(403, 'forbidden', 'Autorisation CHRONOS requise.')
  return user
}

export async function rateLimit(key: string, action: string, limit: number, windowSeconds: number) {
  const db = getFirestore()
  const id = createHash('sha256').update(`${action}:${key}`).digest('hex')
  const ref = db.collection(COLLECTIONS.rateLimits).doc(id)
  await db.runTransaction(async (tx) => {
    const snapshot = await tx.get(ref)
    const now = Timestamp.now()
    const data = snapshot.data()
    const resetAt = data?.resetAt instanceof Timestamp ? data.resetAt : null
    const expired = !resetAt || resetAt.toMillis() <= now.toMillis()
    const count = expired ? 0 : Number(data?.count ?? 0)
    if (count >= limit) throw new ApiError(429, 'rate_limited', 'Trop de requêtes. Réessayez plus tard.')
    tx.set(ref, {
      count: count + 1,
      resetAt: expired ? Timestamp.fromMillis(now.toMillis() + windowSeconds * 1000) : resetAt,
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true })
  })
}

export function idempotencyKey(req: Request) {
  const value = req.header('idempotency-key')?.trim()
  if (!value || !/^[A-Za-z0-9_-]{16,128}$/.test(value)) throw new ApiError(400, 'idempotency_required', 'Une clé d’idempotence valide est requise.')
  return value
}
