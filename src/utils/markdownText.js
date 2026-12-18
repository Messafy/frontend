const LINE_PREFIX = /^\s*(#{1,6}\s+|>\s?|[-*+]\s+\[[ xX]\]\s+|[-*+]\s+|\d+[.)]\s+)/
const FENCE = /^\s*```/
const DIVIDER = /^\s*([-*_])(\s*\1){2,}\s*$/

const INLINE_RULES = [
    [/<\/?u>/g, ''],
    [/`([^`]+)`/g, '$1'],
    [/(\*\*|__)(.+?)\1/g, '$2'],
    [/~~(.+?)~~/g, '$1'],
    [/(^|[^\w*])\*(?!\s)(.+?)\*(?!\w)/g, '$1$2'],
    [/(^|[^\w_])_(?!\s)(.+?)_(?!\w)/g, '$1$2'],
]

export function markdownToPlainText(markdown = '') {
    return markdown
        .split('\n')
        .filter(line => !FENCE.test(line) && !DIVIDER.test(line))
        .map(line =>
            INLINE_RULES.reduce(
                (text, [pattern, replacement]) => text.replace(pattern, replacement),
                line.replace(LINE_PREFIX, ''),
            ),
        )
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
}

export function noteExcerpt(content = '', title = '') {
    const lines = content.trimStart().split('\n')
    const firstLine = markdownToPlainText(lines[0] ?? '')
    const repeatsTitle =
        /^\s*#{1,6}\s/.test(lines[0] ?? '') && firstLine.toLocaleLowerCase() === title.trim().toLocaleLowerCase()
    return markdownToPlainText(repeatsTitle ? lines.slice(1).join('\n') : content)
}
