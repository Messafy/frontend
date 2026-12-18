import { useState } from 'react'
import { userEvent, within } from 'storybook/test'
import AccountRegistrationForm from './AccountRegistrationForm.jsx'

function Form(args) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [lockerPassword, setLockerPassword] = useState('')

    return (
        <div style={{ width: 380, maxWidth: '100%' }}>
            <AccountRegistrationForm
                {...args}
                email={email}
                password={password}
                confirmPassword={confirmPassword}
                lockerPassword={lockerPassword}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onConfirmPasswordChange={setConfirmPassword}
                onLockerPasswordChange={setLockerPassword}
                onSubmit={event => event.preventDefault()}
            />
        </div>
    )
}

const meta = {
    title: 'Organisms/AccountRegistrationForm',
    component: AccountRegistrationForm,
    tags: ['autodocs'],
    args: { loading: false, errors: {} },
    render: args => <Form {...args} />,
}

export default meta

export const Default = {}
export const Loading = { args: { loading: true } }
export const WithErrors = {
    args: {
        errors: {
            password: new Error('Password must be 8–128 characters and contain a number and a special character'),
            confirmPassword: new Error('Passwords do not match'),
            lockerPassword: new Error('Locker password must be 8–64 printable ASCII characters without spaces'),
        },
    },
}
export const FormError = { args: { errors: { form: new Error('Registration failed') } } }
export const PasswordVisible = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement)
        await userEvent.type(canvas.getByLabelText('Password'), 'secret-123!')
        await userEvent.click(canvas.getAllByRole('button', { name: 'Show password' })[0])
    },
}
export const Mobile = { globals: { viewport: { value: 'mobile1', isRotated: false } } }
