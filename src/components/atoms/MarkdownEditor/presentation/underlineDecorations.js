import { Decoration, MatchDecorator, ViewPlugin } from '@codemirror/view'

/*
 * The Markdown parser does not understand <u>...</u>, so underline is styled by
 * searching the text. The tags are dimmed like any other syntax mark and the
 * text between them is underlined.
 */
const underlineMatcher = new MatchDecorator({
    regexp: /(<u>)(.*?)(<\/u>)/g,
    decorate: (add, from, to, match) => {
        const textStart = from + match[1].length
        const textEnd = to - match[3].length
        add(from, textStart, Decoration.mark({ class: 'md-mark' }))
        if (textEnd > textStart) {
            add(textStart, textEnd, Decoration.mark({ class: 'md-underline' }))
        }
        add(textEnd, to, Decoration.mark({ class: 'md-mark' }))
    },
})

export const underlineDecorations = ViewPlugin.fromClass(
    class {
        constructor(view) {
            this.decorations = underlineMatcher.createDeco(view)
        }

        update(update) {
            this.decorations = underlineMatcher.updateDeco(update, this.decorations)
        }
    },
    {
        decorations: plugin => plugin.decorations,
    },
)
