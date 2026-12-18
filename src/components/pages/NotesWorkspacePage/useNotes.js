import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Client } from '@stomp/stompjs'
import Note from '../../../models/Note.js'
import { WEBSOCKET_URL } from '../../../utils/apiUrl.js'
import { deleteNote, fetchNotes, saveNote, setNotePinned } from '../../../utils/notesApi.js'
import { notesReducer } from './notesReducer.js'

const NO_NOTES = []

function updateNotesCache(queryClient, accountId, action) {
    queryClient.setQueryData(['notes', accountId], (notes = NO_NOTES) => notesReducer(notes, action))
}

export function useNotes(token, accountId) {
    const queryClient = useQueryClient()
    const updateNotes = action => updateNotesCache(queryClient, accountId, action)

    const { data: notes = NO_NOTES } = useQuery({
        queryKey: ['notes', accountId],
        queryFn: ({ signal }) => fetchNotes(token, accountId, signal),
        enabled: Boolean(token && accountId),
    })

    const save = useMutation({
        mutationFn: note => saveNote(token, accountId, note),
        onSuccess: note => updateNotes({ type: 'SAVE_NOTE', note }),
    })

    const remove = useMutation({
        mutationFn: id => deleteNote(token, id),
        onSuccess: (_, id) => updateNotes({ type: 'DELETE_NOTE', id }),
    })

    const pin = useMutation({
        mutationFn: ({ id, pinned }) => setNotePinned(token, id, pinned),
        onSuccess: (pinned, { id }) => updateNotes({ type: 'PIN_NOTE', id, pinned }),
    })

    useEffect(() => {
        if (!token || !accountId) {
            return
        }

        const client = new Client({
            brokerURL: WEBSOCKET_URL,
            connectHeaders: { Authorization: `Bearer ${token}` },
            reconnectDelay: 5000,
            onConnect: () => {
                client.subscribe('/user/queue/notes', message => {
                    try {
                        const note = Note.from(JSON.parse(message.body))
                        updateNotesCache(queryClient, accountId, { type: 'SAVE_NOTE', note })
                    } catch (error) {
                        console.error('Error processing real-time note:', error)
                    }
                })
            },
            onStompError: frame => {
                console.error('Real-time notes connection failed:', frame.headers.message)
            },
        })

        client.activate()
        return () => {
            client.deactivate()
        }
    }, [accountId, token, queryClient])

    return {
        notes,
        saveNote: save.mutateAsync,
        deleteNote: remove.mutateAsync,
        setPinned: pin.mutateAsync,
    }
}
