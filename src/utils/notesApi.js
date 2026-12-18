import Note from '../models/Note.js'
import { API_URL } from './apiUrl.js'
import i18n from '../i18n/index.js'

function authHeaders(token) {
    return { Authorization: `Bearer ${token}` }
}

function jsonHeaders(token) {
    return { ...authHeaders(token), 'Content-Type': 'application/json' }
}

async function request(url, options, errorMessage) {
    const response = await fetch(url, options)
    if (!response.ok) {
        throw new Error(errorMessage)
    }
    return response
}

export async function fetchNotes(token, accountId, signal) {
    const account = encodeURIComponent(accountId)
    const urls = [
        `${API_URL}/v1/notes?ownerId=${account}`,
        `${API_URL}/v1/notes?sharedWith=${account}`,
        `${API_URL}/v1/notes/trash`,
    ]
    const responses = await Promise.all(
        urls.map(url => request(url, { headers: authHeaders(token), signal }, 'Failed to fetch notes')),
    )
    const payloads = await Promise.all(responses.map(response => response.json()))
    const notesById = new Map(payloads.flatMap(notes => notes ?? []).map(note => [note.id, note]))
    return [...notesById.values()].map(note => Note.from(note))
}

function buildSaveRequest(note) {
    const body = {
        title: note.title.trim() || i18n.t('common.untitled'),
        content: note.content,
        tags: note.tags,
    }
    const recipient = {
        recipientPublicCode: note.recipientPublicCode,
        recipientLockerPassword: note.recipientLockerPassword,
    }

    if (note.id && note.type === 'SHARED' && note.originalType === 'PRIVATE') {
        return { url: `${API_URL}/v1/notes/${note.id}/share`, method: 'PATCH', body: recipient }
    }
    if (note.id) {
        return { url: `${API_URL}/v1/notes/${note.id}`, method: 'PATCH', body }
    }
    if (note.type === 'SHARED') {
        return { url: `${API_URL}/v1/notes/shared`, method: 'POST', body: { ...body, ...recipient } }
    }
    return { url: `${API_URL}/v1/notes`, method: 'POST', body }
}

export async function saveNote(token, accountId, note) {
    const { url, method, body } = buildSaveRequest(note)
    const response = await request(
        url,
        { method, headers: jsonHeaders(token), body: JSON.stringify(body) },
        'Failed to save note',
    )
    const saved = await response.json()
    return Note.from({
        ...note,
        ...body,
        ...saved,
        ownerId: saved.ownerId ?? note.ownerId ?? accountId,
        originalType: saved.type ?? note.originalType,
        type: note.type === 'SHARED' ? 'SHARED' : 'PRIVATE',
    })
}

export async function deleteNote(token, id) {
    await request(
        `${API_URL}/v1/notes`,
        { method: 'DELETE', headers: jsonHeaders(token), body: JSON.stringify({ id }) },
        'Failed to delete note',
    )
}

export async function setNotePinned(token, id, pinned) {
    const response = await request(
        `${API_URL}/v1/notes/${id}/pin`,
        { method: 'PATCH', headers: jsonHeaders(token), body: JSON.stringify({ pinned }) },
        'Failed to update note pin',
    )
    const result = await response.json()
    return result.pinned
}
