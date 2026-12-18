import Note from '../../../models/Note.js'

export const initialNotes = []

/*
 * Keeps the list of notes in memory. Every change goes through one of these
 * actions:
 *
 * - LOAD_NOTES replaces the whole list with what the server returned.
 * - SAVE_NOTE updates a note that is already in the list or adds it at the end.
 *   It is used both after saving and when a note arrives in real time.
 * - DELETE_NOTE does not remove the note: it marks it as deleted so it shows up
 *   in the trash.
 * - PIN_NOTE pins or unpins a note.
 *
 * The checks for Note instances catch plain server objects that were not
 * converted with Note.from before reaching the list.
 */
export function notesReducer(notes, action) {
    switch (action.type) {
        case 'LOAD_NOTES':
            if (!action.notes.every(note => note instanceof Note)) {
                throw new TypeError('LOAD_NOTES expects Note instances')
            }
            return action.notes

        case 'SAVE_NOTE':
            if (!(action.note instanceof Note)) {
                throw new TypeError('SAVE_NOTE expects a Note instance')
            }
            return notes.some(note => note.id === action.note.id)
                ? notes.map(note => (note.id === action.note.id ? action.note : note))
                : [...notes, action.note]

        case 'DELETE_NOTE':
            return notes.map(note => (note.id === action.id ? note.withStatus('DELETED') : note))

        case 'PIN_NOTE':
            return notes.map(note => (note.id === action.id ? note.withPinned(action.pinned) : note))

        default:
            return notes
    }
}
