import { useRef, useState } from 'react'
import PropTypes from 'prop-types'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import MarkdownEditor from '../../atoms/MarkdownEditor/MarkdownEditor.jsx'
import TextInput from '../../atoms/TextInput/TextInput.jsx'
import NoteFormattingToolbar from '../NoteFormattingToolbar/NoteFormattingToolbar.jsx'
import Note from '../../../models/Note.js'
import { SAVE_SHORTCUT, getShortcutKey } from '../../../utils/noteShortcuts.js'
import NoteEditorTopbar from './NoteEditorTopbar.jsx'
import NoteByline from './NoteByline.jsx'
import NotePropertiesBar from './NotePropertiesBar.jsx'
import './NoteEditorPanel.scss'
import { useTranslation } from 'react-i18next'

function EmptyEditor() {
    const { t } = useTranslation()
    return (
        <section className='note-editor note-editor--empty' aria-label={t('editor.label')}>
            <div className='note-editor__placeholder'>
                <StyledText as='p' size='body' color='muted'>
                    {t('editor.empty')}
                </StyledText>
            </div>
        </section>
    )
}

/*
 * Right-hand panel where the selected note is read and edited. From top to
 * bottom: the top bar with save and delete, the formatting toolbar, the title,
 * who wrote the note and when, its properties (visibility, recipient and tags)
 * and the Markdown text.
 *
 * The panel does not keep its own copy of the note: every edit produces a new
 * Note and goes up through onSelectedNoteChange, and nothing reaches the
 * server until the user saves with the button or Ctrl/Cmd+S.
 */
export default function NoteEditorPanel({
    selectedNote,
    readOnlyReason,
    accountId,
    accountEmail,
    onSelectedNoteChange,
    saveNote,
    deleteNote,
    onBack,
}) {
    const [isSaving, setIsSaving] = useState(false)
    const [activeFormats, setActiveFormats] = useState([])
    const editorRef = useRef(null)
    const { t } = useTranslation()

    if (!selectedNote) {
        return <EmptyEditor />
    }

    const readOnly = Boolean(readOnlyReason)

    async function handleSave() {
        if (isSaving) {
            return
        }
        setIsSaving(true)
        try {
            await saveNote(selectedNote)
        } finally {
            setIsSaving(false)
        }
    }

    function handleSaveShortcut(event) {
        if (readOnly || getShortcutKey(event) !== SAVE_SHORTCUT.key) {
            return
        }
        event.preventDefault()
        handleSave()
    }

    return (
        <section className='note-editor' aria-label={t('editor.label')} onKeyDown={handleSaveShortcut}>
            <NoteEditorTopbar
                note={selectedNote}
                readOnlyReason={readOnlyReason}
                isSaving={isSaving}
                onBack={onBack}
                onDelete={() => deleteNote(selectedNote)}
                onSave={handleSave}
            />

            {!readOnly && (
                <NoteFormattingToolbar
                    onFormat={format => editorRef.current?.applyFormat(format)}
                    activeFormats={activeFormats}
                />
            )}

            <div className='note-editor__scroll'>
                <div className='note-editor__document'>
                    <TextInput
                        variant='transparent'
                        className='note-editor__title'
                        value={selectedNote.title}
                        readOnly={readOnly}
                        onChange={event => onSelectedNoteChange(selectedNote.withTitle(event.target.value))}
                        placeholder={t('common.untitled')}
                        aria-label={t('editor.title')}
                    />

                    <NoteByline note={selectedNote} accountId={accountId} accountEmail={accountEmail} />

                    <NotePropertiesBar
                        note={selectedNote}
                        accountId={accountId}
                        readOnly={readOnly}
                        onNoteChange={onSelectedNoteChange}
                    />

                    <MarkdownEditor
                        ref={editorRef}
                        value={selectedNote.content}
                        readOnly={readOnly}
                        onChange={content => onSelectedNoteChange(selectedNote.withContent(content))}
                        onActiveFormatsChange={setActiveFormats}
                        placeholder={readOnly ? undefined : t('editor.placeholder')}
                        aria-label={t('editor.content')}
                    />
                </div>
            </div>
        </section>
    )
}

NoteEditorPanel.propTypes = {
    selectedNote: PropTypes.instanceOf(Note),
    readOnlyReason: PropTypes.oneOf(['deleted', 'received', 'sent']),
    accountId: PropTypes.string,
    accountEmail: PropTypes.string,
    onSelectedNoteChange: PropTypes.func.isRequired,
    saveNote: PropTypes.func.isRequired,
    deleteNote: PropTypes.func.isRequired,
    onBack: PropTypes.func,
}
