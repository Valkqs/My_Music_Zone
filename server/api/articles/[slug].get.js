import fm from 'front-matter'
import { marked } from 'marked'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const source = /^[\w-]+$/.test(slug)
    ? await useStorage('assets:content').getItem(`blog:${slug}.md`)
    : null
  if (!source) {
    throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  }

  // Only render Markdown bundled with the app. Player directives occupy their own line.
  const { attributes, body } = fm(source)
  const blocks = body
    .replace(/^## ([^|\n]+)\|(.+)$/gm, '## $1 <small>$2</small>')
    .split(/^::player\[songmid=["']?(\w+)["']?\]\s*$/gm)
  const content = blocks.map((block, index) => index % 2
    ? { type: 'player', props: { songmid: block } }
    : { type: 'html', content: marked.parse(block) })

  return { ...attributes, content }
})
