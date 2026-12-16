import { getCollection, type CollectionEntry } from 'astro:content'
export type Service = CollectionEntry<'services'>
export const servicePath = (item: Service) => '/services/' + item.id
export const reportPath = (name: string) => '/reports/report-' + name + '-demo.pdf'
export async function services() {
  const items = (await getCollection('services')).sort((a, b) => a.data.order - b.data.order)
  const titles = new Set(items.map((s) => s.data.title))
  if (
    titles.size !== items.length ||
    items.some((s, i) => s.data.order !== i + 1 || !/^[a-z_]+$/.test(s.id))
  )
    throw new Error(
      'Service titles must be unique, sort order consecutive and paths lowercase with underscores.',
    )
  return items
}
