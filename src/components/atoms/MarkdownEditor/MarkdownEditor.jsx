import { useImperativeHandle, useMemo, useRef } from 'react'
import PropTypes from 'prop-types'
import CodeMirror from '@uiw/react-codemirror'
import { applyMarkdownFormat } from './formatting/applyMarkdownFormat.js'
import { createEditorExtensions } from './editorSetup.js'
import { useActiveFormatsReporter } from './useActiveFormatsReporter.js'
import './MarkdownEditor.scss'

/*
 * Markdown editor built on CodeMirror. The text is always plain Markdown, but
 * it is styled while you type, so headings, bold text or tasks already look
 * like the final note. The code is split by responsibility:
 *
 * - editorSetup.js: which CodeMirror features are on and the keyboard shortcuts.
 * - formatting/: the commands behind the toolbar buttons (bold, heading,
 *   list...) and the detection of which formats are under the cursor.
 * - presentation/: how the note looks (styles, task checkboxes, underline).
 *
 * The parent can call ref.current.applyFormat('bold') or ref.current.focus(),
 * and receives the formats under the cursor through onActiveFormatsChange.
 */
export default function MarkdownEditor({
    ref,
    value,
    onChange,
    onActiveFormatsChange,
    readOnly = false,
    placeholder,
    className = '',
    'aria-label': ariaLabel,
}) {
    const editorRef = useRef(null)
    const reportFormats = useActiveFormatsReporter(onActiveFormatsChange)
    const extensions = useMemo(() => createEditorExtensions(ariaLabel), [ariaLabel])

    useImperativeHandle(
        ref,
        () => ({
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
        }),
        [],
    )

    return (
        <CodeMirror
            ref={editorRef}
            className={['markdown-editor', readOnly && 'markdown-editor--readonly', className]
                .filter(Boolean)
                .join(' ')}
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
