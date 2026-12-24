import { type Place, type Room, type Entry, type Content, roomKeys } from './model'
export type Settings = {
  reduced: boolean
  sensitivity: number
  quality: 'Low' | 'Medium' | 'High'
  intro: boolean
  audio: boolean
  analytics: boolean
}
export interface Target {
  name: string
  room?: Room
  entry?: Entry
  map?: boolean
  page?: number
}
export interface Engine {
  go: (room: Place, animate?: boolean) => void
  dispose: () => void
  skip: () => void
  pause: (v: boolean) => void
  configure: (s: Settings) => void
  walk: (x: number, y: number) => void
}
export interface Hooks {
  data: Content
  place: Place
  settings: Settings
  intro: boolean
  onRoom: (r: Place) => void
  onIntro: () => void
  onTarget: (t?: Target) => void
  open: (t: Target) => void
  fail: () => void
}
export const axis = (index: number) => ({
  x: Math.sin((index * Math.PI) / 4),
  z: -Math.cos((index * Math.PI) / 4),
})
export function locate(x: number, z: number): Place {
  for (let i = 0; i < 8; i++) {
    const n = axis(i)
    if (n.x * x + n.z * z > 13.35 && Math.abs(n.z * x - n.x * z) < 6.1) return roomKeys[i]
  }
  return 'universe'
}
export function walkable(x: number, z: number, enabled: Room[]) {
  if (Math.hypot(x, z) < 2.65) return false
  let inside = true
  for (let i = 0; i < 8; i++) {
    const n = axis(i),
      d = n.x * x + n.z * z,
      u = Math.abs(n.z * x - n.x * z)
    if (d > 12.8) inside = false
    if (!enabled.includes(roomKeys[i])) continue
    if (d > 12.55 && d <= 16.25 && u < 2.02) return true
    if (d > 16.25 && d < 30.45 && u < 5.7) {
      if (d > 27.25 && u < 2.35) return false
      if ((u > 3.6 && d > 20) || (d > 22 && d < 26.7 && u > 2.02)) return false
      return true
    }
  }
  return inside
}
