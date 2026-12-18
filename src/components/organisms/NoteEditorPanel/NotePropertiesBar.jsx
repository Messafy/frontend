import { useState } from 'react'
import PropTypes from 'prop-types'
import { IoChevronDownOutline, IoPaperPlaneOutline } from 'react-icons/io5'
import { LuTag } from 'react-icons/lu'
import RemovableTag from '../../atoms/RemovableTag/RemovableTag.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import NoteRecipientEditor from '../../molecules/NoteRecipientEditor/NoteRecipientEditor.jsx'
import PopoverMenu from '../../molecules/PopoverMenu/PopoverMenu.jsx'
import TagListEditor from '../../molecules/TagListEditor/TagListEditor.jsx'
import Note from '../../../models/Note.js'
import { VISIBILITY_OPTIONS, getNoteVisibility } from './noteVisibility.js'
import { useTranslation } from 'react-i18next'

/*
 * Visibility chip. If the user may change it, it opens a menu to choose
 * between private and shared; otherwise it only shows the current value.
 */
function VisibilityProperty({ note, canChoose, onNoteChange }) {
    const [isOpen, setIsOpen] = useState(false)
    const visibility = getNoteVisibility(note)
    const { t } = useTranslation()

    if (!canChoose) {
        return (
            <span className='note-editor__chip note-editor__chip--static'>
                <UiIcon icon={visibility.icon} />
                <span>{t(visibility.label)}</span>
            </span>
        )
    }

    function handleSelect(type) {
        setIsOpen(false)
        if (note.type !== type) {
            onNoteChange(note.withType(type))
        }
    }

    return (
        <>
            <button
                type='button'
                className='note-editor__chip'
                aria-haspopup='listbox'
                aria-expanded={isOpen}
                aria-label={t('editor.visibilityValue', { value: t(visibility.label) })}
                onClick={() => setIsOpen(open => !open)}
            >
                <UiIcon icon={visibility.icon} />
                <span>{t(visibility.label)}</span>
                <UiIcon icon={IoChevronDownOutline} className='note-editor__chip-chevron' />
            </button>
            {isOpen && (
                <PopoverMenu
                    variant='listbox'
                    label={t('editor.visibility')}
                    onClose={() => setIsOpen(false)}
                    onSelect={handleSelect}
                    items={Object.entries(VISIBILITY_OPTIONS).map(([type, option]) => ({
                        id: type,
                        icon: option.icon,
                        label: t(option.label),
                        selected: option === visibility,
                    }))}
                />
            )}
        </>
    )
}

/*
 * For a shared note, the person it will be sent to: their public code and the
 * password of their locker.
 */
function RecipientProperty({ note, onNoteChange }) {
    const [isOpen, setIsOpen] = useState(false)
    const recipientCode = note.recipientPublicCode
    const { t } = useTranslation()

    return (
        <>
            <button
                type='button'
                className={`note-editor__chip ${recipientCode ? 'note-editor__chip--recipient' : 'note-editor__chip--dashed'}`}
                aria-haspopup='dialog'
                aria-expanded={isOpen}
                onClick={() => setIsOpen(open => !open)}
            >
                <UiIcon icon={IoPaperPlaneOutline} />
                <span className='note-editor__chip-label'>{recipientCode || t('editor.addRecipient')}</span>
            </button>
            {isOpen && (
                <NoteRecipientEditor
                    publicCode={recipientCode}
                    lockerPassword={note.recipientLockerPassword}
                    onPublicCodeChange={event => onNoteChange(note.withRecipientPublicCode(event.target.value))}
                    onLockerPasswordChange={event => onNoteChange(note.withRecipientLockerPassword(event.target.value))}
                    onClose={() => setIsOpen(false)}
                />
            )}
        </>
    )
}

function AddTagProperty({ tags, onAdd, onRemove }) {
    const [isOpen, setIsOpen] = useState(false)
    const { t } = useTranslation()

    return (
        <>
            <button
                type='button'
                className='note-editor__chip note-editor__chip--dashed'
                aria-haspopup='dialog'
                aria-expanded={isOpen}
                onClick={() => setIsOpen(open => !open)}
            >
                <UiIcon icon={LuTag} />
                <span>{t('editor.addTag')}</span>
            </button>
            {isOpen && (
                <TagListEditor
                    placement='below'
                    tags={tags}
                    onAdd={onAdd}
                    onRemove={onRemove}
                    onClose={() => setIsOpen(false)}
                />
            )}
        </>
    )
}

/*
 * The row of chips between the title and the text: visibility, recipient and
 * tags. A read-only note only shows its tags, and nothing at all when it has
 * none.
 */
export default function NotePropertiesBar({ note, accountId, readOnly, onNoteChange }) {
    const tags = note.tags ?? []
    const { t } = useTranslation()
    const canChooseVisibility = note.canChooseVisibility(accountId)
    const showRecipient = !readOnly && note.type === 'SHARED' && canChooseVisibility

    if (readOnly && tags.length === 0) {
        return null
    }

    function handleAddTag(tag) {
        onNoteChange(note.withTags([...tags, tag]))
    }

    function handleRemoveTag(tagToRemove) {
        onNoteChange(note.withTags(tags.filter(tag => tag !== tagToRemove)))
    }

    return (
        <ul className='note-editor__properties' aria-label={t('editor.properties')}>
            {!readOnly && (
                <li className='note-editor__property'>
                    <VisibilityProperty note={note} canChoose={canChooseVisibility} onNoteChange={onNoteChange} />
                </li>
            )}

            {showRecipient && (
                <li className='note-editor__property'>
                    <RecipientProperty note={note} onNoteChange={onNoteChange} />
                </li>
            )}

            {tags.map(tag => (
                <li key={tag} className='note-editor__property'>
                    <RemovableTag>{tag}</RemovableTag>
                </li>
            ))}

            {!readOnly && (
                <li className='note-editor__property'>
                    <AddTagProperty tags={tags} onAdd={handleAddTag} onRemove={handleRemoveTag} />
                </li>
            )}
        </ul>
    )
}

const notePropTypes = {
    note: PropTypes.instanceOf(Note).isRequired,
    onNoteChange: PropTypes.func.isRequired,
}

VisibilityProperty.propTypes = { ...notePropTypes, canChoose: PropTypes.bool.isRequired }
RecipientProperty.propTypes = notePropTypes
AddTagProperty.propTypes = {
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
    onAdd: PropTypes.func.isRequired,
    onRemove: PropTypes.func.isRequired,
}

NotePropertiesBar.propTypes = {
    ...notePropTypes,
    accountId: PropTypes.string,
    readOnly: PropTypes.bool.isRequired,
}
