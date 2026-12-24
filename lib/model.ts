export const roomKeys = [
  'projects',
  'innovation',
  'skills',
  'contact',
  'journey',
  'certifications',
  'grc',
  'about',
] as const
export type Room = (typeof roomKeys)[number]
export type Place = Room | 'universe'
export interface Hall {
  slug: Room
  name: string
  intro: string
  visible: boolean
  accent: string
}
export interface Entry {
  id: string
  room: Room
  kind: string
  slug: string
  title: string
  summary: string
  body: string
  status: string
  date: string
  organisation: string
  media: string[]
  links: { name: string; url: string }[]
  tags: string
  published: boolean
  position: number
  demo: '' | 'crm' | 'risk'
  expiry: string
  credential: string
  updated?: string
}
export interface Profile {
  name: string
  headline: string
  summary: string
  location: string
  photo: string
  cv: string
  email: string
  linkedin: string
  github: string
  availability: string
  tagline: string
  welcome: string
  analytics: boolean
  site: string
}
export interface Content {
  profile: Profile
  rooms: Hall[]
  entries: Entry[]
}
export const groupNames = [
  'Project',
  'Education',
  'Experience',
  'Leadership',
  'Milestone',
  'Achievement',
  'Skill',
  'Certification',
  'Research',
  'Topic',
  'Experiment',
  'Profile',
  'FAQ',
]
export const categories = [
  'Business analysis',
  'Intelligent automation',
  'Cybersecurity GRC',
  'IT audit',
  'Risk assessment',
  'AI governance',
  'Data analytics',
  'Financial analysis',
  'Academic research',
  'Entrepreneurship',
]
export const blank: Entry = {
  id: '',
  room: 'projects',
  kind: 'Project',
  slug: '',
  title: '',
  summary: '',
  body: '',
  status: '',
  organisation: '',
  date: '',
  media: [],
  links: [],
  tags: '',
  published: false,
  position: 0,
  demo: '',
  expiry: '',
  credential: '',
}
export function getEntries(data: Content, room: Room) {
  return data.entries.filter((e) => e.room === room && e.kind !== 'FAQ')
}
export function fileUrl(id: string) {
  return '/api/media/' + id
}
export function address(e: Entry) {
  return (e.room === 'projects' ? '/projects/' : '/profile/' + e.room + '/') + e.slug
}
export function plain(text: string) {
  return text.replace(/[*_#`]/g, '').replace(/\[(.+?)\]\(.+?\)/g, '$1')
}
