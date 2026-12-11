import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import AuthFooterMessage from '../../molecules/AuthFooterMessage/AuthFooterMessage.jsx'
import AuthenticationCard from '../../organisms/AuthenticationCard/AuthenticationCard.jsx'
import LoginCredentialsForm from '../../organisms/LoginCredentialsForm/LoginCredentialsForm.jsx'

import { useAuth } from '../../../context/authContext.js'
import { isValidEmail, loginAndLoadSession } from '../../../utils/authApi.js'

import './LoginScreen.scss'

export default function LoginScreen() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState({
        email: null,
        password: null,
        form: null,
    })

    const navigate = useNavigate()
    const { login } = useAuth()

    const validators = {
        email: (value) => (isValidEmail(value) ? null : new Error('Enter a valid email address')),
        password: (value) => (value ? null : new Error('Enter your password')),
    }
    const values = { email, password }

    function updateField(name, value, setValue) {
        setValue(value)
        setError((currentError) => ({
            ...currentError,
            [name]: currentError[name] ? validators[name](value) : null,
            form: null,
        }))
    }

    function handleFieldBlur(name) {
        if (!values[name]) {
            return
        }

        setError((currentError) => ({ ...currentError, [name]: validators[name](values[name]) }))
    }

    async function handleSubmit(event) {
        event.preventDefault()

        const fieldErrors = {
            email: validators.email(email),
            password: validators.password(password),
        }

        setError((currentError) => ({ ...currentError, ...fieldErrors, form: null }))

        if (fieldErrors.email || fieldErrors.password) {
            return
        }

        setLoading(true)

        try {
            login(await loginAndLoadSession({ email, password }))
            navigate('/notes', { replace: true })
        } catch (error) {
            console.error('Login error:', error)
            setError((currentError) => ({
                ...currentError,
                form: error instanceof Error ? error : new Error('Login failed'),
            }))
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className='login-page'>
            <AuthenticationCard
                title='Welcome back'
                subtitle='Sign in to continue writing your notes.'
                footer={<AuthFooterMessage prompt='New here?' linkLabel='Create an account' href='/register' />}
            >
                <LoginCredentialsForm
                    email={email}
                    password={password}
                    onEmailChange={(value) => updateField('email', value, setEmail)}
                    onPasswordChange={(value) => updateField('password', value, setPassword)}
                    onFieldBlur={handleFieldBlur}
                    onSubmit={handleSubmit}
                    loading={loading}
                    errors={error}
                />
            </AuthenticationCard>
        </main>
    )
}
