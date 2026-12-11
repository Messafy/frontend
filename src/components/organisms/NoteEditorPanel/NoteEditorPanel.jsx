import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import StyledText from '../../atoms/StyledText/StyledText.jsx';
import MarkdownEditor from '../../atoms/MarkdownEditor/MarkdownEditor.jsx';
import RemovableTag from '../../atoms/RemovableTag/RemovableTag.jsx';
import ActionButton from '../../atoms/ActionButton/ActionButton.jsx';
import ProfileAvatar from '../../atoms/ProfileAvatar/ProfileAvatar.jsx';
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx';
import {
    IoChevronDownOutline,
    IoLockClosedOutline,
    IoPaperPlaneOutline,
    IoPeopleOutline,
} from 'react-icons/io5';
import { LuChevronLeft, LuChevronRight, LuTag, LuTrash2 } from 'react-icons/lu';
import NoteFormattingToolbar from '../NoteFormattingToolbar/NoteFormattingToolbar.jsx';
import TagListEditor from '../../molecules/TagListEditor/TagListEditor.jsx';
import NoteRecipientEditor from '../../molecules/NoteRecipientEditor/NoteRecipientEditor.jsx';
import PopoverMenu from '../../molecules/PopoverMenu/PopoverMenu.jsx';
import './NoteEditorPanel.scss';
import TextInput from "../../atoms/TextInput/TextInput.jsx";
import { SAVE_SHORTCUT, formatShortcut, getShortcutKey } from '../../../utils/noteShortcuts.js';
import Note from '../../../models/Note.js';

const MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const CONTENT_LIMIT = 1000;

function formatDateTime(date) {
    if (!date) {
        return null;
    }

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    const hours = String(parsed.getHours()).padStart(2, '0');
    const minutes = String(parsed.getMinutes()).padStart(2, '0');

    return `${parsed.getDate()} ${MONTHS[parsed.getMonth()]} ${parsed.getFullYear()}, ${hours}:${minutes}`;
}

function getReadOnlyLabel(readOnlyReason) {
    if (readOnlyReason === 'deleted') return 'Deleted';
    if (readOnlyReason === 'received') return 'Received';
    if (readOnlyReason === 'sent') return 'Sent';
    return null;
}

export default function NoteEditorPanel({ selectedNote, readOnlyReason, accountId, accountEmail, onSelectedNoteChange, saveNote, deleteNote, onBack }) {
    const [isTagEditorOpen, setIsTagEditorOpen] = useState(false);
    const [isVisibilityOpen, setIsVisibilityOpen] = useState(false);
    const [isRecipientOpen, setIsRecipientOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [activeFormats, setActiveFormats] = useState([]);
    const editorRef = useRef(null);

    if (!selectedNote) {
        return (
            <section
                className="note-editor note-editor--empty"
                aria-label="Note editor"
            >
                <div className="note-editor__placeholder">
                    <StyledText as="p" size="body" color="muted">
                        Select a note or create a new one.
                    </StyledText>
                </div>
            </section>
        );
    }

    const readOnly = Boolean(readOnlyReason);
    const isShared = selectedNote.type === 'SHARED';
    const canChooseVisibility = selectedNote.canChooseVisibility(accountId);
    const relationship = selectedNote.relationshipTo(accountId);
    const contactId = relationship === 'RECEIVED'
        ? selectedNote.ownerId
        : selectedNote.sharedWith;
    const contactLabel = relationship === 'RECEIVED' ? 'Sent by' : 'Sent to';
    const createdAt = formatDateTime(selectedNote.createdAt);
    const visibilityIcon = isShared ? IoPeopleOutline : IoLockClosedOutline;
    const visibilityLabel = isShared ? 'Shared' : 'Private';
    const statusLabel = getReadOnlyLabel(readOnlyReason) ?? visibilityLabel;
    const tags = selectedNote.tags ?? [];
    const contentLength = selectedNote.content.trim().length;
    const wordCount = selectedNote.content.trim().split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length;
    const showRecipient = !readOnly && isShared && canChooseVisibility;
    const recipientCode = selectedNote.recipientPublicCode;
    const contactLine = (relationship === 'RECEIVED' || relationship === 'SENT') && contactId
        ? `${contactLabel} ${contactId}`
        : null;
    const byline = contactLine ?? accountEmail;
    const bylineInitial = (contactLine ? contactId : accountEmail)?.charAt(0).toUpperCase();

    function handleTitleChange(event) {
        onSelectedNoteChange(selectedNote.withTitle(event.target.value));
    }

    function handleContentChange(content) {
        onSelectedNoteChange(selectedNote.withContent(content));
    }

    function handleAddTag(tag) {
        onSelectedNoteChange(selectedNote.withTags([...selectedNote.tags, tag]));
    }

    function handleRemoveTag(tagToRemove) {
        onSelectedNoteChange(
            selectedNote.withTags(selectedNote.tags.filter(tag => tag !== tagToRemove))
        );
    }

    function applyFormat(format) {
        editorRef.current?.applyFormat(format);
    }

    async function handleSave() {
        if (isSaving) {
            return;
        }

        setIsSaving(true);
        try {
            await saveNote(selectedNote);
        } finally {
            setIsSaving(false);
        }
    }

    function handleEditorKeyDown(event) {
        if (readOnly || getShortcutKey(event) !== SAVE_SHORTCUT.key) {
            return;
        }

        event.preventDefault();
        handleSave();
    }

    function handleDelete() {
        deleteNote(selectedNote);
    }

    function handleSelectVisibility(type) {
        setIsVisibilityOpen(false);
        if (selectedNote.type === type) {
            return;
        }
        onSelectedNoteChange(selectedNote.withType(type));
    }

    function handlePublicCodeChange(event) {
        onSelectedNoteChange(selectedNote.withRecipientPublicCode(event.target.value));
    }

    function handleLockerPasswordChange(event) {
        onSelectedNoteChange(selectedNote.withRecipientLockerPassword(event.target.value));
    }

    return (
        <section className="note-editor" aria-label="Note editor" onKeyDown={handleEditorKeyDown}>
            <header className="note-editor__topbar">
                {onBack && (
                    <ActionButton variant="icon" className="note-editor__back" aria-label="Back to notes" onClick={onBack}>
                        <UiIcon icon={LuChevronLeft} />
                    </ActionButton>
                )}
                <nav className="note-editor__crumbs" aria-label="Note location">
                    <span className="note-editor__crumb">
                        <UiIcon icon={visibilityIcon} />
                        <span>{statusLabel}</span>
                    </span>
                    <UiIcon icon={LuChevronRight} className="note-editor__crumb-separator" />
                    <span className="note-editor__crumb-title">{selectedNote.title || 'Untitled'}</span>
                </nav>
                {!readOnly && (
                    <div className="note-editor__actions">
                        <span
                            className={contentLength > CONTENT_LIMIT ? 'note-editor__count note-editor__count--over' : 'note-editor__count'}
                            title={`${wordCount} ${wordCount === 1 ? 'word' : 'words'}`}
                            aria-live="polite"
                        >
                            {contentLength} / {CONTENT_LIMIT}
                        </span>
                        <ActionButton variant="icon" aria-label="Delete note" title="Delete note" onClick={handleDelete}>
                            <UiIcon icon={LuTrash2} />
                        </ActionButton>
                        <ActionButton
                            type="button"
                            variant="save"
                            className="note-editor__save"
                            title={`Save note · ${formatShortcut(SAVE_SHORTCUT)}`}
                            aria-keyshortcuts="Control+S Meta+S"
                            aria-busy={isSaving}
                            disabled={isSaving}
                            onClick={handleSave}
                        >
                            {isSaving ? 'Saving…' : 'Save note'}
                        </ActionButton>
                    </div>
                )}
            </header>

            {!readOnly && (
                <NoteFormattingToolbar onFormat={applyFormat} activeFormats={activeFormats} />
            )}

            <div className="note-editor__scroll">
                <div className="note-editor__document">
                    <TextInput
                        variant="transparent"
                        className="note-editor__title"
                        value={selectedNote.title}
                        readOnly={readOnly}
                        onChange={handleTitleChange}
                        placeholder="Untitled"
                        aria-label="Note title"
                    />

                    {(byline || createdAt) && (
                        <p className="note-editor__byline">
                            {byline && (
                                <>
                                    <ProfileAvatar initial={bylineInitial || null} />
                                    <span className="note-editor__byline-owner">{byline}</span>
                                </>
                            )}
                            {byline && createdAt && <span aria-hidden="true">·</span>}
                            {createdAt && <span>Created {createdAt}</span>}
                        </p>
                    )}

                    {(!readOnly || tags.length > 0) && (
                        <ul className="note-editor__properties" aria-label="Note properties">
                            {!readOnly && (
                                <li className="note-editor__property">
                                    {canChooseVisibility ? (
                                        <>
                                            <button
                                                type="button"
                                                className="note-editor__chip"
                                                aria-haspopup="listbox"
                                                aria-expanded={isVisibilityOpen}
                                                aria-label={`Visibility: ${visibilityLabel}`}
                                                onClick={() => setIsVisibilityOpen(open => !open)}
                                            >
                                                <UiIcon icon={visibilityIcon} />
                                                <span>{visibilityLabel}</span>
                                                <UiIcon icon={IoChevronDownOutline} className="note-editor__chip-chevron" />
                                            </button>
                                            {isVisibilityOpen && (
                                                <PopoverMenu
                                                    variant="listbox"
                                                    label="Visibility"
                                                    onClose={() => setIsVisibilityOpen(false)}
                                                    onSelect={handleSelectVisibility}
                                                    items={[
                                                        { id: 'PRIVATE', icon: IoLockClosedOutline, label: 'Private', selected: !isShared },
                                                        { id: 'SHARED', icon: IoPeopleOutline, label: 'Shared', selected: isShared },
                                                    ]}
                                                />
                                            )}
                                        </>
                                    ) : (
                                        <span className="note-editor__chip note-editor__chip--static">
                                            <UiIcon icon={visibilityIcon} />
                                            <span>{visibilityLabel}</span>
                                        </span>
                                    )}
                                </li>
                            )}

                            {showRecipient && (
                                <li className="note-editor__property">
                                    <button
                                        type="button"
                                        className={`note-editor__chip ${recipientCode ? 'note-editor__chip--recipient' : 'note-editor__chip--dashed'}`}
                                        aria-haspopup="dialog"
                                        aria-expanded={isRecipientOpen}
                                        onClick={() => setIsRecipientOpen(open => !open)}
                                    >
                                        <UiIcon icon={IoPaperPlaneOutline} />
                                        <span className="note-editor__chip-label">{recipientCode || 'Add recipient'}</span>
                                    </button>
                                    {isRecipientOpen && (
                                        <NoteRecipientEditor
                                            publicCode={recipientCode}
                                            lockerPassword={selectedNote.recipientLockerPassword}
                                            onPublicCodeChange={handlePublicCodeChange}
                                            onLockerPasswordChange={handleLockerPasswordChange}
                                            onClose={() => setIsRecipientOpen(false)}
                                        />
                                    )}
                                </li>
                            )}

                            {tags.map(tag => (
                                <li key={tag} className="note-editor__property">
                                    <RemovableTag>{tag}</RemovableTag>
                                </li>
                            ))}

                            {!readOnly && (
                                <li className="note-editor__property">
                                    <button
                                        type="button"
                                        className="note-editor__chip note-editor__chip--dashed"
                                        aria-haspopup="dialog"
                                        aria-expanded={isTagEditorOpen}
                                        onClick={() => setIsTagEditorOpen(open => !open)}
                                    >
                                        <UiIcon icon={LuTag} />
                                        <span>Add tag</span>
                                    </button>
                                    {isTagEditorOpen && (
                                        <TagListEditor placement="below" tags={tags} onAdd={handleAddTag} onRemove={handleRemoveTag} onClose={() => setIsTagEditorOpen(false)} />
                                    )}
                                </li>
                            )}
                        </ul>
                    )}

                    <MarkdownEditor
                        ref={editorRef}
                        value={selectedNote.content}
                        readOnly={readOnly}
                        onChange={handleContentChange}
                        onActiveFormatsChange={setActiveFormats}
                        placeholder={readOnly ? undefined : 'Start writing…'}
                        aria-label="Note content"
                    />
                </div>
            </div>

        </section>
    );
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
};
