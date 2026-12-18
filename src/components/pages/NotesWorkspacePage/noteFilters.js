export const FILTER_IDS = ['all', 'pinned', 'trash', 'inbox', 'sent']

export const FILTER_TITLES = {
    all: 'All Notes',
    pinned: 'Pinned',
    sent: 'Sent',
    inbox: 'Inbox',
    trash: 'Trash',
}

/*
 * Each sidebar filter is a view of the same list of notes, based on how the
 * note relates to the current user: their own private notes, notes they sent
 * or notes they received. Deleted notes only appear in the trash, and the
 * trash shows every deleted note whatever its relationship.
 */
function noteMatchesFilter(note, filter, accountId) {
    const relationship = note.relationshipTo(accountId)
    switch (filter) {
        case 'all':
            return relationship === 'PRIVATE'
        case 'pinned':
            return relationship === 'PRIVATE' && note.pinned
        case 'sent':
            return relationship === 'SENT'
        case 'inbox':
            return relationship === 'RECEIVED'
        default:
            return true
    }
}

export function filterNotes(notes, filter, accountId) {
    if (filter === 'trash') {
        return notes.filter(note => note.status === 'DELETED')
    }
    return notes.filter(note => note.status !== 'DELETED' && noteMatchesFilter(note, filter, accountId))
}

function sortPinnedFirst(notes) {
    return [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned))
}

/*
 * The notes shown in the list for a filter. Pinned notes go first, except in
 * the trash, where pinning no longer matters.
 */
export function getVisibleNotes(notes, filter, accountId) {
    const filtered = filterNotes(notes, filter, accountId)
    return filter === 'trash' ? filtered : sortPinnedFirst(filtered)
}

export function countNotesByFilter(notes, accountId) {
    return Object.fromEntries(FILTER_IDS.map(filter => [filter, filterNotes(notes, filter, accountId).length]))
}

/*
 * Says why the selected note cannot be edited, or returns undefined when it
 * can. Deleted notes are read-only, so are notes someone else sent you, and so
 * are shared notes you already sent.
 */
export function getReadOnlyReason(filter, selectedNote, accountId) {
    if (filter === 'trash') {
        return 'deleted'
    }
    if (!selectedNote) {
        return undefined
    }
    const relationship = selectedNote.relationshipTo(accountId)
    if (relationship === 'RECEIVED') {
        return 'received'
    }
    if (relationship === 'SENT' && selectedNote.id != null && selectedNote.originalType === 'SHARED') {
        return 'sent'
    }
    return undefined
}
