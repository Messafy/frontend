import PropTypes from 'prop-types'
import { LuChevronLeft, LuChevronRight, LuTrash2 } from 'react-icons/lu'
import ActionButton from '../../atoms/ActionButton/ActionButton.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import Note from '../../../models/Note.js'
import { SAVE_SHORTCUT, formatShortcut } from '../../../utils/noteShortcuts.js'
import { getNoteVisibility } from './noteVisibility.js'

const CONTENT_LIMIT = 1000

const READ_ONLY_LABELS = {
    deleted: 'Deleted',
    received: 'Received',
    sent: 'Sent',
}

function countWords(text) {
    return text
        .trim()
        .split(/\s+/)
        .filter(word => /[\p{L}\p{N}]/u.test(word)).length
}

/*
 * The bar above the note. On the left, a breadcrumb with where the note lives
 * (private, shared, or why it is read-only) and its title. On the right, only
 * when the note can be edited: the character counter, delete and save.
 */
export default function NoteEditorTopbar({ note, readOnlyReason, isSaving, onBack, onDelete, onSave }) {
    const readOnly = Boolean(readOnlyReason)
    const visibility = getNoteVisibility(note)
    const statusLabel = READ_ONLY_LABELS[readOnlyReason] ?? visibility.label
    const contentLength = note.content.trim().length
    const wordCount = countWords(note.content)

    return (
        <header className='note-editor__topbar'>
            {onBack && (
                <ActionButton variant='icon' className='note-editor__back' aria-label='Back to notes' onClick={onBack}>
                    <UiIcon icon={LuChevronLeft} />
                </ActionButton>
            )}
            <nav className='note-editor__crumbs' aria-label='Note location'>
                <span className='note-editor__crumb'>
                    <UiIcon icon={visibility.icon} />
                    <span>{statusLabel}</span>
                </span>
                <UiIcon icon={LuChevronRight} className='note-editor__crumb-separator' />
                <span className='note-editor__crumb-title'>{note.title || 'Untitled'}</span>
            </nav>
            {!readOnly && (
                <div className='note-editor__actions'>
                    <span
                        className={
                            contentLength > CONTENT_LIMIT
                                ? 'note-editor__count note-editor__count--over'
                                : 'note-editor__count'
                        }
                        title={`${wordCount} ${wordCount === 1 ? 'word' : 'words'}`}
                        aria-live='polite'
                    >
                        {contentLength} / {CONTENT_LIMIT}
                    </span>
                    <ActionButton variant='icon' aria-label='Delete note' title='Delete note' onClick={onDelete}>
                        <UiIcon icon={LuTrash2} />
                    </ActionButton>
                    <ActionButton
                        type='button'
                        variant='save'
                        className='note-editor__save'
                        title={`Save note · ${formatShortcut(SAVE_SHORTCUT)}`}
                        aria-keyshortcuts='Control+S Meta+S'
                        aria-busy={isSaving}
                        disabled={isSaving}
                        onClick={onSave}
                    >
                        {isSaving ? 'Saving…' : 'Save note'}
                    </ActionButton>
                </div>
            )}
        </header>
    )
}

NoteEditorTopbar.propTypes = {
    note: PropTypes.instanceOf(Note).isRequired,
    readOnlyReason: PropTypes.oneOf(['deleted', 'received', 'sent']),
    isSaving: PropTypes.bool.isRequired,
    onBack: PropTypes.func,
    onDelete: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired,
}
