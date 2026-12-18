import PropTypes from 'prop-types'
import ProfileAvatar from '../../atoms/ProfileAvatar/ProfileAvatar.jsx'
import Note from '../../../models/Note.js'
import { formatDateTime } from '../../../utils/dateFormat.js'
import { useTranslation } from 'react-i18next'

/*
 * The line under the title with who the note belongs to and when it was
 * created. For a note you received it shows who sent it, for one you sent who
 * it went to, and for your own notes your email.
 */
function getContactLine(note, accountId, t) {
    const relationship = note.relationshipTo(accountId)
    if (relationship === 'RECEIVED' && note.ownerId) {
        return { text: t('editor.sentBy', { person: note.ownerId }), person: note.ownerId }
    }
    if (relationship === 'SENT' && note.sharedWith) {
        return { text: t('editor.sentTo', { person: note.sharedWith }), person: note.sharedWith }
    }
    return null
}

export default function NoteByline({ note, accountId, accountEmail }) {
    const { t } = useTranslation()
    const contact = getContactLine(note, accountId, t)
    const byline = contact?.text ?? accountEmail
    const initial = (contact ? contact.person : accountEmail)?.charAt(0).toUpperCase()
    const createdAt = formatDateTime(note.createdAt)

    if (!byline && !createdAt) {
        return null
    }

    return (
        <p className='note-editor__byline'>
            {byline && (
                <>
                    <ProfileAvatar initial={initial || null} />
                    <span className='note-editor__byline-owner'>{byline}</span>
                </>
            )}
            {byline && createdAt && <span aria-hidden='true'>·</span>}
            {createdAt && <span>{t('editor.created', { date: createdAt })}</span>}
        </p>
    )
}

NoteByline.propTypes = {
    note: PropTypes.instanceOf(Note).isRequired,
    accountId: PropTypes.string,
    accountEmail: PropTypes.string,
}
