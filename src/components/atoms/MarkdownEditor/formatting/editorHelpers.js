import { EditorSelection } from '@codemirror/state'
import { syntaxTree } from '@codemirror/language'

/*
 * Small helpers shared by every formatting command. They answer the questions
 * the commands keep asking about the document: which Markdown element the
 * cursor is inside, which lines the selection covers and how a line is indented.
 */

export const FORMAT_EVENT = 'input.format'

/*
 * CodeMirror parses the Markdown into a syntax tree. Starting from the node at
 * a position, this walks up to the root, so the caller sees every element that
 * contains that position: the bold text, the paragraph, the list item...
 *
 * When the position sits exactly on the edge between two nodes, `side` picks
 * which one counts: -1 looks at the text before the position and 1 at the text
 * after it.
 */
export function* ancestorsAt(state, pos, side = -1) {
    for (let node = syntaxTree(state).resolveInner(pos, side); node; node = node.parent) {
        yield node
    }
}

export function findAncestor(state, pos, name, side = -1) {
    for (const node of ancestorsAt(state, pos, side)) {
        if (node.name === name) {
            return node
        }
    }
    return null
}

export function selectedLines(state) {
    const { from, to } = state.selection.main
    const first = state.doc.lineAt(from).number
    const last = state.doc.lineAt(to).number
    const lines = []
    for (let number = first; number <= last; number++) {
        lines.push(state.doc.line(number))
    }
    return lines
}

export function splitIndent(text) {
    const indent = text.match(/^\s*/)[0]
    return { indent, body: text.slice(indent.length) }
}

/*
 * Surrounds every selection with `open` and `close` and keeps the inner text
 * selected, so the user can keep typing over it. With nothing selected it
 * inserts a placeholder such as "bold text" and selects that instead.
 */
export function wrapSelection(view, open, close, placeholder) {
    view.dispatch(
        view.state.changeByRange(range => {
            const text = range.empty ? placeholder : view.state.sliceDoc(range.from, range.to)
            const textStart = range.from + open.length
            return {
                changes: { from: range.from, to: range.to, insert: `${open}${text}${close}` },
                range: EditorSelection.range(textStart, textStart + text.length),
            }
        }),
        { userEvent: FORMAT_EVENT },
    )
}
