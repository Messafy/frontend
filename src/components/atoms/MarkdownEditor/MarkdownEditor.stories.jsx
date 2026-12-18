import { useState } from 'react'
import MarkdownEditor from './MarkdownEditor.jsx'

const sample = [
    '# Odoo migration plan',
    'Review the **installed modules** and plan the *data migration*.',
    '',
    '## Checklist',
    '- [x] Accounting',
    '- [ ] Inventory',
    '- [ ] Sales ~~and CRM~~',
    '',
    '> Confirm the `l10n_es` modules with the <u>whole team</u>.',
    '',
    '```',
    'odoo-bin -u all -d production',
    '```',
    '',
    '---',
    '',
    '1. Export data',
    '2. Import data',
].join('\n')

function Playground({ initialValue = sample, ...args }) {
    const [value, setValue] = useState(initialValue)
    const [formats, setFormats] = useState([])

    return (
        <div style={{ width: 640 }}>
            <MarkdownEditor
                {...args}
                value={value}
                onChange={setValue}
                onActiveFormatsChange={setFormats}
                aria-label='Note content'
            />
            <p style={{ color: '#62666d', fontSize: 12 }}>Active: {formats.join(', ')}</p>
        </div>
    )
}

const meta = {
    title: 'Atoms/MarkdownEditor',
    component: MarkdownEditor,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    render: args => <Playground {...args} />,
}

export default meta

export const AllFormats = {}
export const Empty = { args: { initialValue: '', placeholder: 'Start writing…' } }
export const ReadOnly = { args: { readOnly: true } }
