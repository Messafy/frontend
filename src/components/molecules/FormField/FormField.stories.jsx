import { useState } from 'react'
import { IoKeyOutline, IoLockClosedOutline, IoMailOutline, IoShieldCheckmarkOutline } from 'react-icons/io5'
import FormField from './FormField.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'

function Field(args) {
    const [value, setValue] = useState(args.defaultValue ?? '')

    return <FormField {...args} value={value} onValueChange={setValue} />
}

const meta = {
    title: 'Molecules/FormField',
    component: FormField,
    tags: ['autodocs'],
    args: {
        label: 'Email address',
        type: 'email',
        icon: IoMailOutline,
        placeholder: 'you@example.com',
        autoComplete: 'email',
    },
    argTypes: { icon: { control: false }, label: { control: 'text' } },
    render: args => <Field {...args} />,
    decorators: [
        Story => (
            <div style={{ width: 380, maxWidth: '100%' }}>
                <Story />
            </div>
        ),
    ],
}

export default meta

export const Default = {}
export const WithHint = {
    args: {
        label: 'Password',
        type: 'password',
        icon: IoLockClosedOutline,
        placeholder: '••••••••',
        hint: '8–128 characters, with a number and a symbol',
    },
}
export const WithError = {
    args: { defaultValue: 'ana@', error: new Error('Enter a valid email address') },
}
export const Password = {
    args: {
        label: 'Password',
        type: 'password',
        icon: IoLockClosedOutline,
        placeholder: '••••••••',
        defaultValue: 'secret-123',
    },
}
export const WithDescription = {
    args: {
        label: (
            <>
                <UiIcon icon={IoShieldCheckmarkOutline} />
                Locker password
            </>
        ),
        description: 'Keep your locker password safe. You’ll need it to receive shared notes from other people.',
        hint: '8–64 characters, no spaces',
        type: 'password',
        icon: IoKeyOutline,
        placeholder: 'Choose a password to keep safe',
    },
}
