import { WidgetType } from '@codemirror/view'
import i18n from '../../../../i18n/index.js'

/*
 * Draws a clickable checkbox in place of the "[ ]" or "[x]" of a task. The text
 * in the document does not change; CodeMirror only shows this element over it.
 * The click itself is handled in blockDecorations.js.
 */
export class CheckboxWidget extends WidgetType {
    constructor(checked) {
        super()
        this.checked = checked
    }

    eq(other) {
        return other.checked === this.checked
    }

    toDOM() {
        const box = document.createElement('span')
        box.className = this.checked ? 'md-checkbox md-checkbox--checked' : 'md-checkbox'
        box.setAttribute('role', 'checkbox')
        box.setAttribute('aria-checked', String(this.checked))
        box.setAttribute('aria-label', i18n.t(this.checked ? 'markdown.markNotDone' : 'markdown.markDone'))
        return box
    }

    ignoreEvent() {
        return false
    }
}
