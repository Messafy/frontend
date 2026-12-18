import { EditorView } from '@codemirror/view'
import { markdownHighlighting } from './highlightStyle.js'
import { blockDecorations } from './blockDecorations.js'
import { underlineDecorations } from './underlineDecorations.js'

/*
 * Everything that changes how the note looks without changing its text:
 * styled Markdown, whole-line styles with task checkboxes, underline, and
 * wrapping long lines instead of scrolling sideways.
 */
export const markdownPresentation = [
    markdownHighlighting,
    blockDecorations,
    underlineDecorations,
    EditorView.lineWrapping,
]
