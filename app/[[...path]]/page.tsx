import { notFound } from 'next/navigation'
import { content } from '@/lib/db'
import { address } from '@/lib/model'
import Shell from '@/components/Shell'
export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ path?: string[] }> }
export async function generateMetadata({ params }: Props) {
  const { entries, rooms, profile: p } = content(),
    path = (await params).path || [],
    key = path.join('/')
  const e = entries.find((e) => address(e) === '/' + key)
  const title =
    e?.title ||
    rooms.find((r) => r.slug === path.at(-1))?.name ||
    (
      { profile: 'Professional Profile', privacy: 'Privacy', universe: 'Central Atrium' } as Record<
        string,
        string
      >
    )[key] ||
    p.site
  return { title: title + ' — ' + p.name, description: e?.summary || p.summary }
}
export default async function Page({ params }: Props) {
  const data = content(),
    path = (await params).path || [],
    key = path.join('/')
  const e = data.entries.find((e) => address(e) === '/' + key && e.kind !== 'FAQ')
  if (
    !e &&
    ![
      '',
      'universe',
      'profile',
      'privacy',
      ...data.rooms.flatMap((r) => [r.slug, 'profile/' + r.slug]),
    ].includes(key)
  )
    notFound()
  return <Shell data={data} initial={key} entry={e} />
}
