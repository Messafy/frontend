import { useImperativeHandle, useMemo, useRef } from 'react'
import PropTypes from 'prop-types'
import CodeMirror from '@uiw/react-codemirror'
import { Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { markdown, markdownKeymap, markdownLanguage } from '@codemirror/lang-markdown'
import { applyMarkdownFormat, getActiveFormats } from './markdownCommands.js'
import { markdownPresentation } from './markdownDecorations.js'
import './MarkdownEditor.scss'

const FORMAT_KEYMAP = [
    { key: 'Mod-b', format: 'bold' },
    { key: 'Mod-i', format: 'italic' },
    { key: 'Mod-u', format: 'underline' },
    { key: 'Mod-e', format: 'code' },
    { key: 'Mod-Shift-x', format: 'strike' },
].map(({ key, format }) => ({ key, run: view => applyMarkdownFormat(view, format), preventDefault: true }))

const BASE_EXTENSIONS = [
    history(),
    Prec.high(keymap.of(FORMAT_KEYMAP)),
    keymap.of([...markdownKeymap, ...defaultKeymap, ...historyKeymap]),
    markdown({ base: markdownLanguage }),
    markdownPresentation,
]

function sameFormats(first, second) {
    return first.size === second.size && [...first].every(format => second.has(format))
}

export default function MarkdownEditor({ ref, value, onChange, onActiveFormatsChange, readOnly = false, placeholder, className = '', 'aria-label': ariaLabel }) {
    const editorRef = useRef(null)
    const lastFormatsRef = useRef(new Set())

    const extensions = useMemo(() => [
        BASE_EXTENSIONS,
        EditorView.contentAttributes.of({
            'aria-label': ariaLabel ?? 'Markdown editor',
            'aria-multiline': 'true',
            spellcheck: 'true',
            autocapitalize: 'sentences',
        }),
    ], [ariaLabel])

    function reportFormats(state) {
        const formats = getActiveFormats(state)
        if (!sameFormats(formats, lastFormatsRef.current)) {
            lastFormatsRef.current = formats
            onActiveFormatsChange?.([...formats])
        }
    }

    useImperativeHandle(ref, () => ({
        applyFormat(format) {
            const view = editorRef.current?.view
            if (!view) {
                return
            }
            applyMarkdownFormat(view, format)
            view.focus()
        },
        focus() {
            editorRef.current?.view?.focus()
        },
    }), [])

    return (
        <CodeMirror
            ref={editorRef}
            className={['markdown-editor', readOnly && 'markdown-editor--readonly', className].filter(Boolean).join(' ')}
            value={value}
            onChange={newValue => onChange?.(newValue)}
            onCreateEditor={view => reportFormats(view.state)}
            onUpdate={update => {
                if (update.docChanged || update.selectionSet) {
                    reportFormats(update.state)
                }
            }}
            extensions={extensions}
            basicSetup={false}
            indentWithTab={false}
            theme='none'
            editable={!readOnly}
            readOnly={readOnly}
            placeholder={placeholder}
        />
    )
}

MarkdownEditor.propTypes = {
    ref: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
    value: PropTypes.string.isRequired,
    onChange: PropTypes.func,
    onActiveFormatsChange: PropTypes.func,
    readOnly: PropTypes.bool,
    placeholder: PropTypes.string,
    className: PropTypes.string,
    'aria-label': PropTypes.string,
}
