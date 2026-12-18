import PropTypes from 'prop-types'
import { IoLockClosedOutline, IoMailOutline } from 'react-icons/io5'
import FormField from '../../molecules/FormField/FormField.jsx'
import ActionButton from '../../atoms/ActionButton/ActionButton.jsx'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import './LoginCredentialsForm.scss'

export default function LoginCredentialsForm({
    email,
    password,
    onEmailChange,
    onPasswordChange,
    onFieldBlur,
    onSubmit,
    loading = false,
    errors,
}) {
    return (
        <form className='login-form' noValidate aria-busy={loading} onSubmit={onSubmit}>
            <FormField
                label='Email address'
                type='email'
                icon={IoMailOutline}
                placeholder='you@example.com'
                autoComplete='email'
                inputMode='email'
                required
                value={email}
                onValueChange={onEmailChange}
                onBlur={() => onFieldBlur?.('email')}
                disabled={loading}
                error={errors.email}
            />

            <FormField
                label='Password'
                type='password'
                icon={IoLockClosedOutline}
                placeholder='••••••••'
                autoComplete='current-password'
                required
                value={password}
                onValueChange={onPasswordChange}
                onBlur={() => onFieldBlur?.('password')}
                disabled={loading}
                error={errors.password}
            />

            {errors.form && (
                <StyledText as='p' size='small' color='danger' role='alert'>
                    {errors.form.message}
                </StyledText>
            )}

            <ActionButton type='submit' disabled={loading}>
                {loading ? 'Signing in…' : 'Sign in'}
            </ActionButton>
        </form>
    )
}

LoginCredentialsForm.propTypes = {
    email: PropTypes.string.isRequired,
    password: PropTypes.string.isRequired,
    onEmailChange: PropTypes.func.isRequired,
    onPasswordChange: PropTypes.func.isRequired,
    onFieldBlur: PropTypes.func,
    onSubmit: PropTypes.func.isRequired,
    loading: PropTypes.bool,
    errors: PropTypes.shape({
        email: PropTypes.instanceOf(Error),
        password: PropTypes.instanceOf(Error),
        form: PropTypes.instanceOf(Error),
    }).isRequired,
}
