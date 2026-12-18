import { isInlineFormat, toggleInlineFormat } from './inlineFormats.js'
import { toggleUnderline } from './underline.js'
import { isLineFormat, setLineFormat } from './lineFormats.js'
import { insertDivider, toggleCodeBlock } from './blockFormats.js'

/*
 * Single entry point used by the toolbar and the keyboard shortcuts. It
 * receives a format name such as "bold", "heading2" or "divider" and passes it
 * to the command that knows how to apply it. It returns true when it changed
 * the document, which tells CodeMirror the key press was handled.
 */
export function applyMarkdownFormat(view, format) {
    if (view.state.readOnly) {
        return false
    }
    if (isInlineFormat(format)) {
        return toggleInlineFormat(view, format)
    }
    if (format === 'underline') {
        return toggleUnderline(view)
    }
    if (isLineFormat(format)) {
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
