import { useState } from 'react'
import { userEvent, within } from 'storybook/test'
import NoteEditorPanel from './NoteEditorPanel.jsx'
import Note from '../../../models/Note.js'

const accountId = 'account-1'

const privateNote = new Note({
    id: 'note-1',
    title: 'Odoo migration plan',
    content: 'Review the installed modules and plan the data migration.\n\n- Accounting\n- Inventory\n- Sales',
    type: 'PRIVATE',
    ownerId: accountId,
    tags: ['Odoo', 'Migration'],
    createdAt: '2026-11-11T09:30:00',
})

function Panel({ initialNote, readOnlyReason, width = 640, saveDelay = 0, withBack = false }) {
    const [note, setNote] = useState(initialNote)

    return (
        <div style={{ width, maxWidth: '100%', height: 560, display: 'flex', flexDirection: 'column' }}>
            <NoteEditorPanel
                selectedNote={note}
                readOnlyReason={readOnlyReason}
                accountId={accountId}
                accountEmail='luis@example.com'
                onSelectedNoteChange={setNote}
                saveNote={() => new Promise(resolve => setTimeout(resolve, saveDelay))}
                deleteNote={async () => {}}
                onBack={withBack ? () => {} : undefined}
            />
        </div>
    )
}

const meta = {
    title: 'Organisms/NoteEditorPanel',
    component: NoteEditorPanel,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: { initialNote: privateNote },
    render: args => <Panel {...args} />,
}

export default meta

export const Private = {}
export const NewNote = { args: { initialNote: Note.draft() } }
export const Received = {
    args: {
        readOnlyReason: 'received',
        initialNote: new Note({ ...privateNote, type: 'SHARED', ownerId: 'account-2', sharedWith: accountId }),
    },
}
export const Deleted = { args: { readOnlyReason: 'deleted' } }

const sharedNote = privateNote.withType('SHARED')

export const Shared = { args: { initialNote: sharedNote } }
export const SharedWithRecipient = {
    args: {
        initialNote: sharedNote.withRecipientPublicCode('ABC123XYZ789').withRecipientLockerPassword('locker-pass'),
    },
}
export const RecipientOpen = {
    args: { initialNote: sharedNote },
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole('button', { name: 'Add recipient' }))
    },
}
export const Sent = {
    args: {
        readOnlyReason: 'sent',
        initialNote: new Note({ ...privateNote, type: 'SHARED', sharedWith: 'account-2' }),
    },
}
export const LongContent = {
    args: {
        initialNote: new Note({
            ...privateNote,
            content: Array.from(
                { length: 12 },
                (_, index) => `Paragraph ${index + 1}: review the module list and confirm the migration owners.`,
            ).join('\n\n'),
        }),
    },
}
export const Mobile = {
    args: { width: '100%', withBack: true },
    globals: { viewport: { value: 'mobile1', isRotated: false } },
}
export const SlowSave = {
    args: { saveDelay: 2000 },
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole('button', { name: 'Save note' }))
    },
}
export const FormatShortcut = {
    play: async ({ canvasElement }) => {
        const textarea = within(canvasElement).getByRole('textbox', { name: 'Note content' })
        await userEvent.click(textarea)
        await userEvent.keyboard('{Control>}b{/Control}')
    },
}
