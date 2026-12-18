import RemovableTag from './RemovableTag.jsx'

const meta = {
    title: 'Atoms/RemovableTag',
    component: RemovableTag,
    tags: ['autodocs'],
    args: { children: 'Odoo' },
}

export default meta

export const Static = {}
export const Removable = { args: { onRemove: () => {} } }
export const LongInNarrowSpace = {
    args: { children: 'Spanish localisation and accounting migration', onRemove: () => {} },
    decorators: [
        Story => (
            <div style={{ width: 160 }}>
                <Story />
            </div>
        ),
    ],
}
