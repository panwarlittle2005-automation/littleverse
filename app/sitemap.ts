import { content } from '@/lib/db'
import { address } from '@/lib/model'
import { headers } from 'next/headers'
export const dynamic = 'force-dynamic'
export default async function sitemap() {
  const h = await headers()
  const origin =
    process.env.PUBLIC_ORIGIN || (h.get('x-forwarded-proto') || 'http') + '://' + h.get('host')
  const data = content()
  return [
    '/',
    '/profile',
    '/privacy',
    '/universe',
    ...data.rooms.flatMap((r) => ['/' + r.slug, '/profile/' + r.slug]),
    ...data.entries.filter((e) => e.kind !== 'FAQ').map(address),
  ].map((path) => ({ url: origin + path }))
}
