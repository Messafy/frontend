import { RangeSetBuilder } from '@codemirror/state'
import { Decoration, ViewPlugin } from '@codemirror/view'
import { syntaxTree } from '@codemirror/language'
import { CheckboxWidget } from './CheckboxWidget.js'

/*
 * Some elements are styled as whole lines rather than as text: the left bar of
 * a quote, the background of a code block or the line of a divider. Tasks also
 * live here, because their "[ ]" is swapped for a real checkbox and a finished
 * task gets its whole line struck through.
 */
const LINE_CLASSES = {
    Blockquote: 'md-line--quote',
    FencedCode: 'md-line--codeblock',
    HorizontalRule: 'md-line--divider',
}

const TASK_MARKER = /^\[[ xX]\]$/

function lineClassDecorations(node, doc) {
    const lineClass = LINE_CLASSES[node.name]
    if (!lineClass) {
        return []
    }
    const decorations = []
    const lastLine = doc.lineAt(node.to).number
    for (let number = doc.lineAt(node.from).number; number <= lastLine; number++) {
        const line = doc.line(number)
        decorations.push({ from: line.from, to: line.from, decoration: Decoration.line({ class: lineClass }) })
    }
    return decorations
}

function taskDecorations(node, doc) {
    if (node.name !== 'TaskMarker') {
        return []
    }
    const checked = /x/i.test(doc.sliceString(node.from, node.to))
    const decorations = [
        {
            from: node.from,
            to: node.to,
            decoration: Decoration.replace({ widget: new CheckboxWidget(checked) }),
        },
    ]
    if (checked) {
        const line = doc.lineAt(node.from)
        decorations.push({
            from: line.from,
            to: line.from,
            decoration: Decoration.line({ class: 'md-line--task-done' }),
        })
    }
    return decorations
}

/*
 * Only the part of the note on screen is decorated, which keeps long notes
 * fast. CodeMirror requires decorations to be added in document order, so they
 * are collected first and sorted before building the final set.
 */
function buildBlockDecorations(view) {
    const { doc } = view.state
    const found = []

    for (const { from, to } of view.visibleRanges) {
        syntaxTree(view.state).iterate({
            from,
            to,
            enter: node => {
                found.push(...lineClassDecorations(node, doc), ...taskDecorations(node, doc))
            },
        })
    }

    const builder = new RangeSetBuilder()
    found
        .sort((a, b) => a.from - b.from || a.to - b.to)
        .forEach(({ from, to, decoration }) => builder.add(from, to, decoration))
    return builder.finish()
}

/*
 * Clicking a checkbox flips the character between the brackets: "[ ]" becomes
 * "[x]" and back. The check on the three characters makes sure we never edit
 * something that is not a task marker.
 */
function toggleTaskAt(view, position) {
    const marker = view.state.sliceDoc(position, position + 3)
    if (!TASK_MARKER.test(marker)) {
        return
    }
    view.dispatch({
        changes: { from: position + 1, to: position + 2, insert: /x/i.test(marker) ? ' ' : 'x' },
        userEvent: 'input.toggle',
    })
}

function handleCheckboxClick(event, view) {
    const target = event.target
    if (!(target instanceof Element) || !target.classList.contains('md-checkbox')) {
        return false
    }
    event.preventDefault()
    if (!view.state.readOnly) {
        toggleTaskAt(view, view.posAtDOM(target))
    }
    return true
}

/*
 * The decorations are rebuilt whenever the text, the visible area or the
 * syntax tree changes. The tree can change on its own because CodeMirror
 * parses long documents in the background.
 */
export const blockDecorations = ViewPlugin.fromClass(
    class {
        constructor(view) {
            this.decorations = buildBlockDecorations(view)
        }

        update(update) {
            if (
                update.docChanged ||
                update.viewportChanged ||
                syntaxTree(update.startState) !== syntaxTree(update.state)
            ) {
                this.decorations = buildBlockDecorations(update.view)
            }
        }
    },
    {
        decorations: plugin => plugin.decorations,
        eventHandlers: { mousedown: handleCheckboxClick },
    },
)
