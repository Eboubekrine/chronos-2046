'use client'

import { useSyncExternalStore } from 'react'
import { ARCHIVES } from './museum-data'

export type MissionId = 'intro' | 'timeline' | 'lab' | 'earth' | 'capsule' | 'humans'

export type Capsule = {
  code: string
  problem: string
  innovation: string
  action: string
  signature: string
  sealedAt: string
}

export type ProgressState = {
  restored: { id: string; at: string }[]
  visitedRooms: string[]
  missions: MissionId[]
  capsule: Capsule | null
}

const KEY = 'chronos-2046-progress'
const EMPTY: ProgressState = { restored: [], visitedRooms: [], missions: [], capsule: null }

let state: ProgressState = EMPTY
let loaded = false
const listeners = new Set<() => void>()

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const raw = window.localStorage.getItem(KEY)
    if (raw) state = { ...EMPTY, ...JSON.parse(raw) }
  } catch {
    state = EMPTY
  }
}

function commit(next: ProgressState) {
  state = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  load()
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  load()
  return state
}

function getServerSnapshot() {
  return EMPTY
}

export function useProgress() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const ratio = s.restored.length / ARCHIVES.length
  return {
    ...s,
    ratio,
    percent: Math.round(ratio * 100),
    isRestored: (id: string) => s.restored.some((r) => r.id === id),
  }
}

export const progressActions = {
  restore(id: string) {
    load()
    if (state.restored.some((r) => r.id === id)) return
    commit({ ...state, restored: [...state.restored, { id, at: new Date().toISOString() }] })
  },
  visitRoom(slug: string) {
    load()
    if (state.visitedRooms.includes(slug)) return
    commit({ ...state, visitedRooms: [...state.visitedRooms, slug] })
  },
  completeMission(id: MissionId) {
    load()
    if (state.missions.includes(id)) return
    commit({ ...state, missions: [...state.missions, id] })
  },
  sealCapsule(capsule: Capsule) {
    load()
    const missions: MissionId[] = state.missions.includes('capsule')
      ? state.missions
      : [...state.missions, 'capsule']
    commit({ ...state, capsule, missions })
  },
  restoreAll() {
    load()
    const now = new Date().toISOString()
    const existing = new Set(state.restored.map((r) => r.id))
    commit({
      ...state,
      restored: [
        ...state.restored,
        ...ARCHIVES.filter((a) => !existing.has(a.id)).map((a) => ({ id: a.id, at: now })),
      ],
    })
  },
  reset() {
    commit(EMPTY)
  },
}
