import { useState } from 'react'

import AuthFooterMessage from '../../molecules/AuthFooterMessage/AuthFooterMessage.jsx'
import ToastNotification from '../../molecules/ToastNotification/ToastNotification.jsx'
import AuthenticationCard from '../../organisms/AuthenticationCard/AuthenticationCard.jsx'
import AccountRegistrationForm from '../../organisms/AccountRegistrationForm/AccountRegistrationForm.jsx'

import { useAuth } from '../../../context/authContext.js'
import {
    isValidEmail,
    loginAndLoadSession,
    registerAccount,
    validateLockerPassword,
    validatePassword,
} from '../../../utils/authApi.js'

import './RegistrationScreen.scss'
import { Trans, useTranslation } from 'react-i18next'

export default function RegistrationScreen() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [lockerPassword, setLockerPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [notification, setNotification] = useState(null)
    const [error, setError] = useState({
        email: null,
        password: null,
        confirmPassword: null,
        lockerPassword: null,
        form: null,
    })

    const { login } = useAuth()
    const { t } = useTranslation()

    const values = { email, password, confirmPassword, lockerPassword }
    const toError = message => (message ? new Error(message) : null)
    const validators = {
        email: fields => (isValidEmail(fields.email) ? null : new Error(t('auth.errors.invalidEmail'))),
        password: fields => toError(validatePassword(fields.password)),
        confirmPassword: fields => {
            if (!fields.confirmPassword) return new Error(t('auth.errors.confirmPassword'))
            return fields.confirmPassword === fields.password ? null : new Error(t('auth.errors.passwordsDoNotMatch'))
        },
        lockerPassword: fields => toError(validateLockerPassword(fields.lockerPassword)),
    }

    function updateField(name, value, setValue) {
        const nextValues = { ...values, [name]: value }

        setValue(value)
        setError(currentError => ({
            ...currentError,
            [name]: currentError[name] ? validators[name](nextValues) : null,
            ...(name === 'password' &&
                currentError.confirmPassword && {
                    confirmPassword: validators.confirmPassword(nextValues),
                }),
            form: null,
        }))
    }

    function handleFieldBlur(name) {
        if (!values[name]) {
            return
        }

        setError(currentError => ({ ...currentError, [name]: validators[name](values) }))
    }

    async function handleSubmit(event) {
        event.preventDefault()

        const fieldErrors = Object.fromEntries(
            Object.entries(validators).map(([name, validate]) => [name, validate(values)]),
        )

        setError(currentError => ({ ...currentError, ...fieldErrors, form: null }))

        if (Object.values(fieldErrors).some(Boolean)) {
            return
        }

        setLoading(true)

        try {
            await registerAccount({ email, password, lockerPassword })
            setNotification({
                title: t('auth.register.verificationTitle'),
                message: (
                    <Trans
                        i18nKey='auth.register.verificationMessage'
                        values={{ email }}
                        components={{ strong: <strong /> }}
                    />
                ),
            })
            login(await loginAndLoadSession({ email, password }))
        } catch (error) {
            console.error('Register error:', error)
            setError(currentError => ({
                ...currentError,
                form: error instanceof Error ? error : new Error(t('auth.errors.registrationFailed')),
            }))
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className='register-page'>
            <AuthenticationCard
                title={t('auth.register.title')}
                subtitle={t('auth.register.subtitle')}
                footer={
                    <AuthFooterMessage
                        prompt={t('auth.register.prompt')}
                        linkLabel={t('auth.register.link')}
                        href='/login'
                    />
                }
            >
                <AccountRegistrationForm
                    email={email}
                    password={password}
                    confirmPassword={confirmPassword}
                    lockerPassword={lockerPassword}
                    onEmailChange={value => updateField('email', value, setEmail)}
                    onPasswordChange={value => updateField('password', value, setPassword)}
                    onConfirmPasswordChange={value => updateField('confirmPassword', value, setConfirmPassword)}
                    onLockerPasswordChange={value => updateField('lockerPassword', value, setLockerPassword)}
                    onFieldBlur={handleFieldBlur}
                    onSubmit={handleSubmit}
                    loading={loading}
                    errors={error}
                />
            </AuthenticationCard>

            {notification && (
                <ToastNotification title={notification.title} onClose={() => setNotification(null)}>
                    {notification.message}
                </ToastNotification>
            )}
        </main>
    )
}
