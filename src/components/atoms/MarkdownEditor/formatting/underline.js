import { FORMAT_EVENT, wrapSelection } from './editorHelpers.js'
import i18n from '../../../../i18n/index.js'

/*
 * Markdown has no underline, so the editor writes it as the HTML tags
 * <u>...</u>. The parser does not turn them into a node of their own, which is
 * why underline is found by searching the text instead of the syntax tree.
 */
const OPEN_TAG = '<u>'
const CLOSE_TAG = '</u>'
const UNDERLINE_PATTERN = /<u>(.*?)<\/u>/g

/*
 * Returns where the <u>...</u> that contains the whole selection starts and
 * ends, or null when there is none. Underlines never span several lines, so
 * only the line of the selection needs to be searched.
 */
export function findUnderlineAround(state, from, to) {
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

export function toggleUnderline(view) {
    const { from, to } = view.state.selection.main
    const underline = findUnderlineAround(view.state, from, to)

    if (underline) {
        view.dispatch({
            changes: [
                { from: underline.start, to: underline.start + OPEN_TAG.length },
                { from: underline.end - CLOSE_TAG.length, to: underline.end },
            ],
            userEvent: FORMAT_EVENT,
        })
        return true
    }

    wrapSelection(view, OPEN_TAG, CLOSE_TAG, i18n.t('markdown.underlinePlaceholder'))
    return true
}
