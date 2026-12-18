import { FORMAT_EVENT, findAncestor, wrapSelection } from './editorHelpers.js'
import i18n from '../../../../i18n/index.js'

/*
 * Inline formats wrap a piece of text in the same mark on both sides, like
 * **bold** or `code`. `node` is the name the Markdown parser gives to that
 * element, which lets us tell whether the cursor is already inside one.
 */
const INLINE_FORMATS = {
    bold: { mark: '**', node: 'StrongEmphasis', placeholder: 'markdown.boldPlaceholder' },
    italic: { mark: '*', node: 'Emphasis', placeholder: 'markdown.italicPlaceholder' },
    strike: { mark: '~~', node: 'Strikethrough', placeholder: 'markdown.strikePlaceholder' },
    code: { mark: '`', node: 'InlineCode', placeholder: 'markdown.codePlaceholder' },
}

const FORMAT_BY_NODE = Object.fromEntries(Object.entries(INLINE_FORMATS).map(([format, { node }]) => [node, format]))

export function isInlineFormat(format) {
    return format in INLINE_FORMATS
}

export function inlineFormatForNode(nodeName) {
    return FORMAT_BY_NODE[nodeName]
}

/*
 * The parser splits an element like **bold** into its opening mark, the text
 * and its closing mark. We only get both marks back when the element is
 * complete; a half-typed "**bold" has no closing mark yet.
 */
function marksOf(element) {
    const open = element.firstChild
    const close = element.lastChild
    return open && close && open !== close ? [open, close] : null
}

/*
 * Works like a toggle button. If the whole selection is already inside, say,
 * bold text, the ** marks around it are removed. Otherwise the selection gets
 * wrapped in new marks.
 */
export function toggleInlineFormat(view, format) {
    const { mark, node, placeholder } = INLINE_FORMATS[format]
    const { state } = view
    const { from, to } = state.selection.main
    const element = findAncestor(state, from, node)
    const marks = element && element.to >= to ? marksOf(element) : null

    if (marks) {
        view.dispatch({
            changes: marks.map(syntaxMark => ({ from: syntaxMark.from, to: syntaxMark.to })),
            userEvent: FORMAT_EVENT,
        })
        return true
    }

    wrapSelection(view, mark, mark, i18n.t(placeholder))
    return true
}
