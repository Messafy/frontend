import { IoLockClosedOutline, IoPeopleOutline } from 'react-icons/io5'

export const VISIBILITY_OPTIONS = {
    PRIVATE: { icon: IoLockClosedOutline, label: 'Private' },
    SHARED: { icon: IoPeopleOutline, label: 'Shared' },
}

export function getNoteVisibility(note) {
    return note.type === 'SHARED' ? VISIBILITY_OPTIONS.SHARED : VISIBILITY_OPTIONS.PRIVATE
}
