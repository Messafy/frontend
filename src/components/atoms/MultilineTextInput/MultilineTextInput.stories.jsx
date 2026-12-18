import MultilineTextInput from './MultilineTextInput.jsx'

const meta = {
    title: 'Atoms/MultilineTextInput',
    component: MultilineTextInput,
    tags: ['autodocs'],
    args: { placeholder: 'Write your note...' },
    decorators: [
        Story => (
            <div style={{ width: 360 }}>
                <Story />
            </div>
        ),
    ],
}

export default meta

export const Empty = {}
export const Filled = {
    args: { defaultValue: 'Meeting notes\n\n- Review the Odoo migration plan\n- Confirm the OCA modules' },
}
export const LongContent = {
    args: {
        defaultValue:
            'https://github.com/OCA/l10n-spain/tree/18.0/l10n_es_aeat_sii_oca/models/account_move_and_other_very_long_paths\n\n' +
            Array.from({ length: 12 }, (_, index) => `- Item ${index + 1}`).join('\n'),
    },
}
