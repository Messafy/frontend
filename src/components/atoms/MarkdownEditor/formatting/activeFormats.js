import { ancestorsAt, findAncestor, splitIndent } from './editorHelpers.js'
import { inlineFormatForNode } from './inlineFormats.js'
import { lineHasFormat } from './lineFormats.js'
import { findUnderlineAround } from './underline.js'

const HEADINGS = ['heading1', 'heading2', 'heading3']
const LINE_FORMATS_TO_REPORT = [...HEADINGS, 'task', 'bullet', 'ordered', 'quote']

/*
 * Works out which formats apply where the cursor is, so the toolbar can light
 * up the matching buttons. It looks at three things:
 *
 * - Inline formats: every bold, italic, strikethrough or code element that
 *   contains the cursor.
 * - The current line: its prefix tells whether it is a heading, list or quote,
 *   and whether it sits inside a code block.
 * - Underline, found in the text because it is written as <u> tags.
 *
 * A line that is not a heading counts as a paragraph.
 */
export function getActiveFormats(state) {
    const { from, to, head } = state.selection.main
    const line = state.doc.lineAt(head)
    const active = new Set([...inlineFormatsAt(state, head), ...lineFormatsOf(line)])

    if (isInsideNode(state, line.from, 'FencedCode')) {
        active.add('codeBlock')
    }
    if (findUnderlineAround(state, from, to)) {
        active.add('underline')
    }
    if (!HEADINGS.some(format => active.has(format))) {
        active.add('paragraph')
    }

    return active
}

function inlineFormatsAt(state, pos) {
    return [...ancestorsAt(state, pos)].map(node => inlineFormatForNode(node.name)).filter(Boolean)
}

function lineFormatsOf(line) {
    const { body } = splitIndent(line.text)
    return LINE_FORMATS_TO_REPORT.filter(format => lineHasFormat(format, body))
}

/*
 * The start of a line is the edge between that line and the previous one, so
 * both sides are checked: otherwise the first line of a code block would not
 * count as being inside it.
 */
function isInsideNode(state, pos, name) {
    if (findAncestor(state, pos, name, -1)) {
        return true
    }
    return pos < state.doc.length && findAncestor(state, pos, name, 1) !== null
}
