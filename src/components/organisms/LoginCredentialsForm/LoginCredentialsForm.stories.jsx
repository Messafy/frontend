import { useState } from 'react'
import { userEvent, within } from 'storybook/test'
import LoginCredentialsForm from './LoginCredentialsForm.jsx'

function Form(args) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    return (
        <div style={{ width: 380, maxWidth: '100%' }}>
            <LoginCredentialsForm
                {...args}
                email={email}
                password={password}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onSubmit={event => event.preventDefault()}
            />
        </div>
    )
}

const meta = {
    title: 'Organisms/LoginCredentialsForm',
    component: LoginCredentialsForm,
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
            email: new Error('Enter a valid email address'),
            password: new Error('Enter your password'),
        },
    },
}
export const FormError = { args: { errors: { form: new Error('Invalid email or password') } } }
export const PasswordVisible = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement)
        await userEvent.type(canvas.getByLabelText('Password'), 'secret-123')
        await userEvent.click(canvas.getByRole('button', { name: 'Show password' }))
    },
}
export const Mobile = { globals: { viewport: { value: 'mobile1', isRotated: false } } }
