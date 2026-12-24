import { z } from 'zod'
import { roomKeys, groupNames } from './model'
const text = z.string().trim().max(400)
const label = z.string().trim().min(1).max(90)
const link = z.url({ protocol: /^https$/ }).max(1500)
const file = z.string().regex(/^[a-z0-9-]{1,90}\.(pdf|webp)$/)
export const item = z
  .object({
    id: z
      .string()
      .max(120)
      .regex(/^[a-z0-9-]*$/),
    room: z.enum(roomKeys),
    kind: z.enum(groupNames),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100),
    title: label,
    summary: z.string().trim().min(1).max(1500),
    body: z.string().max(32000),
    status: text,
    date: text,
    organisation: text,
    media: z.array(file).max(16),
    links: z.array(z.object({ name: label, url: link })).max(12),
    tags: text,
    published: z.boolean(),
    position: z.number().finite(),
    demo: z.enum(['', 'crm', 'risk']),
    expiry: text,
    credential: text,
  })
  .refine(
    (e) =>
      e.kind !== 'Certification' ||
      ['Completed', 'Planned', 'In progress', 'Expired'].includes(e.status),
    'Select a certification status'
  )
export const person = z.object({
  name: label,
  headline: text,
  summary: z.string().max(2500),
  location: label,
  photo: file.or(z.literal('')),
  cv: file.or(z.literal('')),
  email: z.email().or(z.literal('')),
  linkedin: link.or(z.literal('')),
  github: link.or(z.literal('')),
  availability: z.string().max(1500),
  tagline: text,
  welcome: text,
  analytics: z.boolean(),
  site: label.max(22),
})
export const hall = z.object({
  slug: z.enum(roomKeys),
  name: label.max(38),
  intro: text,
  visible: z.boolean(),
  accent: z.string().regex(/^#[a-f0-9]{6}$/i),
})
export const enquiry = z.object({
  name: label,
  email: z.email().max(254),
  message: z.string().trim().min(10).max(3500),
  topic: z.enum(['Opportunity', 'Meeting', 'Other']),
  website: z.literal(''),
})
export const event = z.object({
  event: z.enum([
    'Visit',
    'Room',
    'Project',
    'Credential',
    'CV',
    'Profile',
    'Duration',
    '3D unavailable',
  ]),
  subject: z.string().max(100),
  device: z.enum(['Mobile', 'Desktop']),
  value: z.number().int().min(0).max(86400),
})
