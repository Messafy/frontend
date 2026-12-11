import { RangeSetBuilder } from '@codemirror/state'
import { Decoration, EditorView, MatchDecorator, ViewPlugin, WidgetType } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting, syntaxTree } from '@codemirror/language'
import { tags } from '@lezer/highlight'

const markdownHighlightStyle = HighlightStyle.define([
    { tag: tags.heading1, class: 'md-heading md-heading--1' },
    { tag: tags.heading2, class: 'md-heading md-heading--2' },
    { tag: tags.heading3, class: 'md-heading md-heading--3' },
    { tag: [tags.heading4, tags.heading5, tags.heading6], class: 'md-heading' },
    { tag: tags.strong, class: 'md-strong' },
    { tag: tags.emphasis, class: 'md-emphasis' },
    { tag: tags.strikethrough, class: 'md-strike' },
    { tag: tags.monospace, class: 'md-code' },
    { tag: tags.processingInstruction, class: 'md-mark' },
    { tag: tags.quote, class: 'md-quote' },
    { tag: tags.contentSeparator, class: 'md-mark' },
    { tag: [tags.link, tags.url], class: 'md-link' },
    { tag: tags.labelName, class: 'md-mark' },
])

class CheckboxWidget extends WidgetType {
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
        box.setAttribute('aria-label', this.checked ? 'Mark task as not done' : 'Mark task as done')
        return box
    }

    ignoreEvent() {
        return false
    }
}

const LINE_CLASSES = {
    Blockquote: 'md-line--quote',
    FencedCode: 'md-line--codeblock',
    HorizontalRule: 'md-line--divider',
}

function buildBlockDecorations(view) {
    const builder = new RangeSetBuilder()
    const pending = []

    for (const { from, to } of view.visibleRanges) {
        syntaxTree(view.state).iterate({
            from,
            to,
            enter: node => {
                const lineClass = LINE_CLASSES[node.name]
                if (lineClass) {
                    const firstLine = view.state.doc.lineAt(node.from)
                    const lastLine = view.state.doc.lineAt(node.to)
                    for (let number = firstLine.number; number <= lastLine.number; number++) {
                        const line = view.state.doc.line(number)
                        pending.push({ from: line.from, to: line.from, decoration: Decoration.line({ class: lineClass }) })
                    }
                }

                if (node.name === 'TaskMarker') {
                    const checked = /x/i.test(view.state.sliceDoc(node.from, node.to))
                    pending.push({
                        from: node.from,
                        to: node.to,
                        decoration: Decoration.replace({ widget: new CheckboxWidget(checked) }),
                    })
                    if (checked) {
                        const line = view.state.doc.lineAt(node.from)
                        pending.push({ from: line.from, to: line.from, decoration: Decoration.line({ class: 'md-line--task-done' }) })
                    }
                }
            },
        })
    }

    pending
        .sort((a, b) => a.from - b.from || a.to - b.to)
        .forEach(({ from, to, decoration }) => builder.add(from, to, decoration))

    return builder.finish()
}

const blockDecorations = ViewPlugin.fromClass(class {
    constructor(view) {
        this.decorations = buildBlockDecorations(view)
    }

    update(update) {
        if (update.docChanged || update.viewportChanged || syntaxTree(update.startState) !== syntaxTree(update.state)) {
            this.decorations = buildBlockDecorations(update.view)
        }
    }
}, {
    decorations: plugin => plugin.decorations,
    eventHandlers: {
        mousedown(event, view) {
            const target = event.target
            if (!(target instanceof Element) || !target.classList.contains('md-checkbox')) {
                return false
            }
            event.preventDefault()
            if (view.state.readOnly) {
                return true
            }
            const position = view.posAtDOM(target)
            const marker = view.state.sliceDoc(position, position + 3)
            if (!/^\[[ xX]\]$/.test(marker)) {
                return true
            }
            view.dispatch({
                changes: { from: position + 1, to: position + 2, insert: /x/i.test(marker) ? ' ' : 'x' },
                userEvent: 'input.toggle',
            })
            return true
        },
    },
})

const underlineMatcher = new MatchDecorator({
    regexp: /(<u>)(.*?)(<\/u>)/g,
    decorate: (add, from, to, match) => {
        const openEnd = from + match[1].length
        const closeStart = to - match[3].length
        add(from, openEnd, Decoration.mark({ class: 'md-mark' }))
        if (closeStart > openEnd) {
            add(openEnd, closeStart, Decoration.mark({ class: 'md-underline' }))
        }
        add(closeStart, to, Decoration.mark({ class: 'md-mark' }))
    },
})

const underlineDecorations = ViewPlugin.fromClass(class {
    constructor(view) {
        this.decorations = underlineMatcher.createDeco(view)
    }

    update(update) {
        this.decorations = underlineMatcher.updateDeco(update, this.decorations)
    }
}, {
    decorations: plugin => plugin.decorations,
})

export const markdownPresentation = [
    syntaxHighlighting(markdownHighlightStyle),
    blockDecorations,
    underlineDecorations,
    EditorView.lineWrapping,
]
