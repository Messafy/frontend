import { useState } from 'react'
import NoteRecipientEditor from './NoteRecipientEditor.jsx'

function Playground({ initialCode = '', initialPassword = '' }) {
    const [code, setCode] = useState(initialCode)
    const [password, setPassword] = useState(initialPassword)

    return (
        <div style={{ position: 'relative', height: 220 }}>
            <NoteRecipientEditor
                publicCode={code}
                lockerPassword={password}
                onPublicCodeChange={event => setCode(event.target.value)}
                onLockerPasswordChange={event => setPassword(event.target.value)}
                onClose={() => {}}
            />
        </div>
    )
}

const meta = {
    title: 'Molecules/NoteRecipientEditor',
    component: NoteRecipientEditor,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    render: args => <Playground {...args} />,
}

export default meta

export const Empty = {}
export const Filled = { args: { initialCode: 'ABC123XYZ789', initialPassword: 'locker-pass' } }
export const MobileSheet = {
    globals: { viewport: { value: 'mobile1', isRotated: false } },
}
