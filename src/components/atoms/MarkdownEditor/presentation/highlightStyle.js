import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'

/*
 * Gives each kind of Markdown element a CSS class, so headings look bigger,
 * bold text looks bold and so on while the user types. The look itself lives
 * in MarkdownEditor.scss. "md-mark" is for the syntax characters (**, #, >),
 * which are shown dimmed.
 */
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

export const markdownHighlighting = syntaxHighlighting(markdownHighlightStyle)
