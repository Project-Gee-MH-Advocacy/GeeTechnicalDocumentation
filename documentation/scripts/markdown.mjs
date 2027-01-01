// Ignore example snippets. Preserve line breaks so headings keep their boundaries.
export function prose(source) {
  let fence
  return source.split(/\r?\n/).map(line => {
    if (fence) {
      if (fence.test(line)) fence = undefined
      return ''
    }
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1]
    if (!marker) return line
    fence = new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`)
    return ''
  }).join('\n')
}

// Each repository has one type and one ownership description in the index.
export function repositoryEntries(index) {
  return index.matchAll(/^- \*\*Repository\*\* — \[(Gee\w+)\]\(([^)\n]+)\)\n  - \*\*Type\*\* — (.+)\n  - \*\*What it owns\*\* — \S.*$/gm)
}

// GitHub-style anchors for the ATX headings used here, including duplicate titles.
export function headings(body) {
  const ids = new Set()
  for (const [, title] of body.matchAll(/^ {0,3}#{1,6}[ \t]+(.+)$/gm)) {
    const slug = title.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-')
    let id = slug
    for (let i = 1; ids.has(id); i++) id = `${slug}-${i}`
    ids.add(id)
  }
  // Older bookmarks still point at the original numbered section names.
  for (const [, name] of body.matchAll(/<a\b[^>]*\sname=["']([^"']+)["']/gi)) ids.add(name)
  return ids
}
