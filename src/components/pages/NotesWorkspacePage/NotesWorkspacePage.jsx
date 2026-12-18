import NotesNavigationSidebar from '../../organisms/NotesNavigationSidebar/NotesNavigationSidebar.jsx'
import NotesListPanel from '../../organisms/NotesListPanel/NotesListPanel.jsx'
import NoteEditorPanel from '../../organisms/NoteEditorPanel/NoteEditorPanel.jsx'
import './NotesWorkspacePage.scss'

import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/authContext.js'
import Note from '../../../models/Note.js'
import { useNotes } from './useNotes.js'
import { countNotesByFilter, getReadOnlyReason, getVisibleNotes } from './noteFilters.js'
import { useTranslation } from 'react-i18next'

export default function NotesWorkspacePage() {
    const { session, logout } = useAuth()
    const navigate = useNavigate()
    const { t } = useTranslation()
    const [isNavigationOpen, setIsNavigationOpen] = useState(false)
    const [selectedNote, setSelectedNote] = useState(null)
    const [activeFilter, setActiveFilter] = useState('all')

    const accountId = session?.account?.id
    const token = session?.token
    const { notes, saveNote, deleteNote, setPinned } = useNotes(token, accountId)

    async function handleSave(note) {
        if (!token || !accountId) {
            return
        }
        try {
            setSelectedNote(await saveNote(note))
        } catch (error) {
            console.error('Error saving note:', error)
        }
    }

    async function handleDelete(note) {
        try {
            if (note.id) {
                await deleteNote(note.id)
            }
            setSelectedNote(null)
        } catch (error) {
            console.error('Error deleting note:', error)
        }
    }

    const togglePinned = useCallback(
        async note => {
            if (!note.id || note.status === 'DELETED') {
                return
            }
            try {
                const pinned = await setPinned({ id: note.id, pinned: !note.pinned })
                const shouldClearSelection = activeFilter === 'pinned' && !pinned
                setSelectedNote(shouldClearSelection ? null : note.withPinned(pinned))
            } catch (error) {
                console.error('Error updating note pin:', error)
            }
        },
        [activeFilter, setPinned],
    )

    const selectFilter = useCallback(filter => {
        setActiveFilter(filter)
        setSelectedNote(null)
        setIsNavigationOpen(false)
    }, [])

    const openNavigation = useCallback(() => setIsNavigationOpen(true), [])
    const closeNavigation = useCallback(() => setIsNavigationOpen(false), [])
    const closeEditor = useCallback(() => setSelectedNote(null), [])

    const handleLogout = useCallback(() => {
        logout()
        navigate('/login', { replace: true })
    }, [logout, navigate])

    const createNote = useCallback(() => {
        setActiveFilter('all')
        setSelectedNote(Note.draft())
    }, [])

    const visibleNotes = useMemo(
        () => getVisibleNotes(notes, activeFilter, accountId),
        [notes, activeFilter, accountId],
    )
    const filterCounts = useMemo(() => countNotesByFilter(notes, accountId), [notes, accountId])
    const readOnlyReason = getReadOnlyReason(activeFilter, selectedNote, accountId)

    return (
        <main className={selectedNote ? 'note-page note-page--editor-open' : 'note-page'}>
            <NotesNavigationSidebar
                activeFilter={activeFilter}
                onSelectFilter={selectFilter}
                account={session?.account}
                counts={filterCounts}
                onLogout={handleLogout}
                isOpen={isNavigationOpen}
                onClose={closeNavigation}
            />
            <NotesListPanel
                title={t(`filters.${activeFilter}`)}
                notes={visibleNotes}
                selectedNoteId={selectedNote?.id}
                accountId={accountId}
                onSelectNote={setSelectedNote}
                onCreateNote={createNote}
                onTogglePin={togglePinned}
                onOpenNavigation={openNavigation}
            />
            <NoteEditorPanel
                selectedNote={selectedNote}
                onSelectedNoteChange={setSelectedNote}
                saveNote={handleSave}
                deleteNote={handleDelete}
                accountId={accountId}
                accountEmail={session?.account?.email}
                readOnlyReason={readOnlyReason}
                onBack={closeEditor}
            />
        </main>
    )
}
