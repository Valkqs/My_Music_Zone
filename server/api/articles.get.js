import fm from 'front-matter'

export default defineEventHandler(async () => {
  const storage = useStorage('assets:content')
  const files = (await storage.getKeys('blog')).filter(key => /^blog:[\w-]+\.md$/.test(key))
  const articles = await Promise.all(files.map(async (key) => {
    const { attributes } = fm(await storage.getItem(key))
    return { ...attributes, slug: key.slice('blog:'.length, -'.md'.length) }
  }))
  return articles.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
})
