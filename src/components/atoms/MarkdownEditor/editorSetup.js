import { Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { markdown, markdownKeymap, markdownLanguage } from '@codemirror/lang-markdown'
import { applyMarkdownFormat } from './formatting/applyMarkdownFormat.js'
import { markdownPresentation } from './presentation/markdownPresentation.js'
import i18n from '../../../i18n/index.js'

/*
 * "Mod" means Ctrl on Windows and Linux and Cmd on macOS. These shortcuts get
 * high priority so they win over any default binding for the same keys.
 */
const FORMAT_SHORTCUTS = [
    { key: 'Mod-b', format: 'bold' },
    { key: 'Mod-i', format: 'italic' },
    { key: 'Mod-u', format: 'underline' },
    { key: 'Mod-e', format: 'code' },
    { key: 'Mod-Shift-x', format: 'strike' },
]

const formatKeymap = FORMAT_SHORTCUTS.map(({ key, format }) => ({
    key,
    run: view => applyMarkdownFormat(view, format),
    preventDefault: true,
}))

/*
 * The editor starts empty (no basicSetup) and only gets what it needs: undo
 * history, the shortcuts above, the standard editing keys, Markdown parsing
 * and the visual styling of the note.
 */
const baseExtensions = [
    history(),
    Prec.high(keymap.of(formatKeymap)),
    keymap.of([...markdownKeymap, ...defaultKeymap, ...historyKeymap]),
    markdown({ base: markdownLanguage }),
    markdownPresentation,
]

export function createEditorExtensions(ariaLabel) {
    return [
        baseExtensions,
        EditorView.contentAttributes.of({
            'aria-label': ariaLabel ?? i18n.t('markdown.label'),
            'aria-multiline': 'true',
            spellcheck: 'true',
            autocapitalize: 'sentences',
        }),
    ]
}
