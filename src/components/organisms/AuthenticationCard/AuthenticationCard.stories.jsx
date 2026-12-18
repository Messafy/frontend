import { useState } from 'react'
import AuthenticationCard from './AuthenticationCard.jsx'
import AuthFooterMessage from '../../molecules/AuthFooterMessage/AuthFooterMessage.jsx'
import LoginCredentialsForm from '../LoginCredentialsForm/LoginCredentialsForm.jsx'

function LoginForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    return (
        <LoginCredentialsForm
            email={email}
            password={password}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onSubmit={event => event.preventDefault()}
            errors={{}}
        />
    )
}

const meta = {
    title: 'Organisms/AuthenticationCard',
    component: AuthenticationCard,
    tags: ['autodocs'],
    args: {
        title: 'Welcome back',
        subtitle: 'Sign in to continue writing your notes.',
        footer: <AuthFooterMessage prompt='New here?' linkLabel='Create an account' href='/register' />,
        children: <LoginForm />,
    },
    argTypes: { children: { control: false }, footer: { control: false } },
    decorators: [
        Story => (
            <div style={{ width: 420, maxWidth: '100%' }}>
                <Story />
            </div>
        ),
    ],
}

export default meta

export const Login = {}
export const Registration = {
    args: {
        title: 'Create your account',
        subtitle: 'Sign up to start writing your notes.',
        footer: <AuthFooterMessage prompt='Already have an account?' linkLabel='Sign in' href='/login' />,
    },
}
export const WithoutFooter = { args: { footer: undefined } }
export const Mobile = { globals: { viewport: { value: 'mobile1', isRotated: false } } }
