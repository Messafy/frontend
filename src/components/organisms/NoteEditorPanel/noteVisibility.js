import { IoLockClosedOutline, IoPeopleOutline } from 'react-icons/io5'

export const VISIBILITY_OPTIONS = {
    PRIVATE: { icon: IoLockClosedOutline, label: 'access.private' },
    SHARED: { icon: IoPeopleOutline, label: 'access.shared' },
}

export function getNoteVisibility(note) {
    return note.type === 'SHARED' ? VISIBILITY_OPTIONS.SHARED : VISIBILITY_OPTIONS.PRIVATE
}
