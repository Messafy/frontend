import { EditorSelection } from '@codemirror/state'
import { syntaxTree } from '@codemirror/language'

const INLINE_FORMATS = {
    bold: { mark: '**', node: 'StrongEmphasis', placeholder: 'bold text' },
    italic: { mark: '*', node: 'Emphasis', placeholder: 'italic text' },
    strike: { mark: '~~', node: 'Strikethrough', placeholder: 'struck text' },
    code: { mark: '`', node: 'InlineCode', placeholder: 'code' },
}

const UNDERLINE_OPEN = '<u>'
const UNDERLINE_CLOSE = '</u>'
const UNDERLINE_PATTERN = /<u>(.*?)<\/u>/g

const LINE_FORMATS = {
    paragraph: { prefix: () => '', test: line => !BLOCK_PREFIX.test(line) },
    heading1: { prefix: () => '# ', test: line => /^# /.test(line) },
    heading2: { prefix: () => '## ', test: line => /^## /.test(line) },
    heading3: { prefix: () => '### ', test: line => /^### /.test(line) },
    bullet: { prefix: () => '- ', test: line => /^[-*+] (?!\[[ xX]\] )/.test(line) },
    ordered: { prefix: index => `${index + 1}. `, test: line => /^\d+[.)] /.test(line) },
    task: { prefix: () => '- [ ] ', test: line => /^[-*+] \[[ xX]\] /.test(line) },
    quote: { prefix: () => '> ', test: line => /^> ?/.test(line) },
}

const BLOCK_PREFIX = /^(#{1,6} |> ?|[-*+] \[[ xX]\] |[-*+] |\d+[.)] )/

function findAncestor(state, pos, name) {
    for (let node = syntaxTree(state).resolveInner(pos, -1); node; node = node.parent) {
        if (node.name === name) {
            return node
        }
    }
    return null
}

function findUnderlineAround(state, from, to) {
    const line = state.doc.lineAt(from)
    if (to > line.to) {
        return null
    }
    for (const match of line.text.matchAll(UNDERLINE_PATTERN)) {
        const start = line.from + match.index
        const end = start + match[0].length
        if (start <= from && end >= to) {
            return { start, end }
        }
    }
    return null
}

function toggleUnderline(view) {
    const { state } = view
    const { from, to } = state.selection.main
    const existing = findUnderlineAround(state, from, to)

    if (existing) {
        view.dispatch({
            changes: [
                { from: existing.start, to: existing.start + UNDERLINE_OPEN.length },
                { from: existing.end - UNDERLINE_CLOSE.length, to: existing.end },
            ],
            userEvent: 'input.format',
        })
        return true
    }

    wrapSelection(view, UNDERLINE_OPEN, UNDERLINE_CLOSE, 'underlined text')
    return true
}

function wrapSelection(view, open, close, placeholder) {
    view.dispatch(view.state.changeByRange(range => {
        const text = range.empty ? placeholder : view.state.sliceDoc(range.from, range.to)
        return {
            changes: { from: range.from, to: range.to, insert: `${open}${text}${close}` },
            range: EditorSelection.range(range.from + open.length, range.from + open.length + text.length),
        }
    }), { userEvent: 'input.format' })
}

function toggleInline(view, format) {
    const { mark, node: nodeName, placeholder } = INLINE_FORMATS[format]
    const { state } = view
    const { from, to } = state.selection.main
    const node = findAncestor(state, from, nodeName)

    if (node && node.to >= to) {
        const open = node.firstChild
        const close = node.lastChild
        if (open && close && open !== close) {
            view.dispatch({
                changes: [
                    { from: open.from, to: open.to },
                    { from: close.from, to: close.to },
                ],
                userEvent: 'input.format',
            })
            return true
        }
    }

    wrapSelection(view, mark, mark, placeholder)
    return true
}

function selectedLines(state) {
    const { from, to } = state.selection.main
    const first = state.doc.lineAt(from).number
    const last = state.doc.lineAt(to).number
    const lines = []
    for (let number = first; number <= last; number++) {
        lines.push(state.doc.line(number))
    }
    return lines
}

function splitIndent(text) {
    const indent = text.match(/^\s*/)[0]
    return { indent, body: text.slice(indent.length) }
}

function setLineFormat(view, format) {
    const { state } = view
    const config = LINE_FORMATS[format]
    const lines = selectedLines(state)
    const alreadyApplied = format !== 'paragraph'
        && lines.every(line => config.test(splitIndent(line.text).body))

    const changes = lines.map((line, index) => {
        const { indent, body } = splitIndent(line.text)
        const existing = body.match(BLOCK_PREFIX)?.[0] ?? ''
        const insert = alreadyApplied ? '' : config.prefix(index)
        return {
            from: line.from + indent.length,
            to: line.from + indent.length + existing.length,
            insert,
        }
    })

    view.dispatch({ changes, userEvent: 'input.format' })
    return true
}

function toggleCodeBlock(view) {
    const { state } = view
    const lines = selectedLines(state)
    const first = lines[0]
    const last = lines.at(-1)
    const before = first.number > 1 ? state.doc.line(first.number - 1) : null
    const after = last.number < state.doc.lines ? state.doc.line(last.number + 1) : null

    if (before && after && /^```/.test(before.text) && /^```\s*$/.test(after.text)) {
        view.dispatch({
            changes: [
                { from: before.from, to: first.from },
                { from: last.to, to: after.to },
            ],
            userEvent: 'input.format',
        })
        return true
    }

    if (first === last && first.length === 0) {
        view.dispatch({
            changes: { from: first.from, insert: '```\n\n```' },
            selection: EditorSelection.cursor(first.from + 4),
            userEvent: 'input.format',
        })
        return true
    }

    view.dispatch({
        changes: [
            { from: first.from, insert: '```\n' },
            { from: last.to, insert: '\n```' },
        ],
        userEvent: 'input.format',
    })
    return true
}

function insertDivider(view) {
    const { state } = view
    const line = state.doc.lineAt(state.selection.main.head)
    const insert = line.length === 0 ? '---\n' : '\n\n---\n'
    const from = line.length === 0 ? line.from : line.to
    view.dispatch({
        changes: { from, to: line.length === 0 ? line.to : from, insert },
        selection: EditorSelection.cursor(from + insert.length),
        userEvent: 'input.format',
    })
    return true
}

export function applyMarkdownFormat(view, format) {
    if (view.state.readOnly) {
        return false
    }
    if (format in INLINE_FORMATS) {
        return toggleInline(view, format)
    }
    if (format === 'underline') {
        return toggleUnderline(view)
    }
    if (format in LINE_FORMATS) {
        return setLineFormat(view, format)
    }
    if (format === 'codeBlock') {
        return toggleCodeBlock(view)
    }
    if (format === 'divider') {
        return insertDivider(view)
    }
    return false
}

const INLINE_NODE_FORMATS = {
    StrongEmphasis: 'bold',
    Emphasis: 'italic',
    Strikethrough: 'strike',
    InlineCode: 'code',
}

const BLOCK_LINE_FORMATS = ['heading1', 'heading2', 'heading3', 'task', 'bullet', 'ordered', 'quote']

function isInsideNode(state, pos, name) {
    return findAncestor(state, pos, name) !== null
        || (pos < state.doc.length && (() => {
            for (let node = syntaxTree(state).resolveInner(pos, 1); node; node = node.parent) {
                if (node.name === name) {
                    return true
                }
            }
            return false
        })())
}

export function getActiveFormats(state) {
    const { from, to, head } = state.selection.main
    const active = new Set()

    for (let node = syntaxTree(state).resolveInner(head, -1); node; node = node.parent) {
        const format = INLINE_NODE_FORMATS[node.name]
        if (format) {
            active.add(format)
        }
    }

    const line = state.doc.lineAt(head)
    const { body } = splitIndent(line.text)
    BLOCK_LINE_FORMATS
        .filter(format => LINE_FORMATS[format].test(body))
        .forEach(format => active.add(format))

    if (isInsideNode(state, line.from, 'FencedCode')) {
        active.add('codeBlock')
    }

    if (findUnderlineAround(state, from, to)) {
        active.add('underline')
    }

    if (!['heading1', 'heading2', 'heading3'].some(format => active.has(format))) {
        active.add('paragraph')
    }

    return active
}
