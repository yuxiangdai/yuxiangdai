const fs = require('node:fs/promises')
const path = require('node:path')

// The article's TeX is fixed. Send its rendered markup instead of KaTeX JS.
exports.onCreatePage = ({ page, actions }) => {
  if (
    page.path !== '/blog/linear-and-sparse-attention/' ||
    page.context.equations
  )
    return
  const equations = require('./src/utils/attention-equations')
  actions.deletePage(page)
  actions.createPage({ ...page, context: { ...page.context, equations } })
}

// An imported KaTeX stylesheet inlines math fonts into every page's HTML.
// Serve it with its relative font URLs intact for the essay alone.
exports.onPreBootstrap = async () => {
  const stylesheet = require.resolve('katex/dist/katex.min.css')
  const target = path.join(__dirname, 'public', 'katex')
  await fs.mkdir(target, { recursive: true })
  await fs.copyFile(stylesheet, path.join(target, 'katex.min.css'))
  await fs.cp(
    path.join(path.dirname(stylesheet), 'fonts'),
    path.join(target, 'fonts'),
    {
      recursive: true,
    }
  )
}
