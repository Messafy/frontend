import { EditorSelection } from '@codemirror/state'
import { FORMAT_EVENT, selectedLines } from './editorHelpers.js'

const FENCE = '```'

/*
 * A code block is a group of lines between two ``` fences. The toggle has three
 * cases:
 *
 * 1. The selected lines already sit between fences: remove both fences.
 * 2. The cursor is on an empty line: write an empty block and put the cursor
 *    inside it, ready to type.
 * 3. Anything else: put a fence above and below the selected lines.
 */
export function toggleCodeBlock(view) {
    const { state } = view
    const lines = selectedLines(state)
    const first = lines[0]
    const last = lines.at(-1)
    const lineAbove = first.number > 1 ? state.doc.line(first.number - 1) : null
    const lineBelow = last.number < state.doc.lines ? state.doc.line(last.number + 1) : null
    const isFenced = lineAbove && lineBelow && /^```/.test(lineAbove.text) && /^```\s*$/.test(lineBelow.text)

    if (isFenced) {
        view.dispatch({
            changes: [
                { from: lineAbove.from, to: first.from },
                { from: last.to, to: lineBelow.to },
            ],
            userEvent: FORMAT_EVENT,
        })
        return true
    }

    if (first === last && first.length === 0) {
        view.dispatch({
            changes: { from: first.from, insert: `${FENCE}\n\n${FENCE}` },
            selection: EditorSelection.cursor(first.from + FENCE.length + 1),
            userEvent: FORMAT_EVENT,
        })
        return true
    }

    view.dispatch({
        changes: [
            { from: first.from, insert: `${FENCE}\n` },
            { from: last.to, insert: `\n${FENCE}` },
        ],
        userEvent: FORMAT_EVENT,
    })
    return true
}

/*
 * Inserts a horizontal rule (---). On an empty line it goes right there; on a
 * line with text it goes after it, separated by a blank line so Markdown does
 * not read the text above as a heading. The cursor ends up below the rule.
 */
export function insertDivider(view) {
    const { state } = view
    const line = state.doc.lineAt(state.selection.main.head)
    const isEmptyLine = line.length === 0
    const from = isEmptyLine ? line.from : line.to
    const insert = isEmptyLine ? '---\n' : '\n\n---\n'

    view.dispatch({
        changes: { from, insert },
        selection: EditorSelection.cursor(from + insert.length),
        userEvent: FORMAT_EVENT,
    })
    return true
}
