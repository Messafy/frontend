import PropTypes from 'prop-types'
import { IoKeyOutline, IoLockClosedOutline, IoMailOutline, IoShieldCheckmarkOutline } from 'react-icons/io5'
import FormField from '../../molecules/FormField/FormField.jsx'
import ActionButton from '../../atoms/ActionButton/ActionButton.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import './AccountRegistrationForm.scss'

export default function AccountRegistrationForm({
    email,
    password,
    confirmPassword,
    lockerPassword,
    onEmailChange,
    onPasswordChange,
    onConfirmPasswordChange,
    onLockerPasswordChange,
    onFieldBlur,
    onSubmit,
    loading = false,
    errors,
}) {
    return (
        <form className='register-form' noValidate aria-busy={loading} onSubmit={onSubmit}>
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
                autoComplete='new-password'
                hint='8–128 characters, with a number and a symbol'
                required
                value={password}
                onValueChange={onPasswordChange}
                onBlur={() => onFieldBlur?.('password')}
                disabled={loading}
                error={errors.password}
            />

            <FormField
                label='Confirm password'
                type='password'
                icon={IoKeyOutline}
                placeholder='••••••••'
                autoComplete='new-password'
                required
                value={confirmPassword}
                onValueChange={onConfirmPasswordChange}
                onBlur={() => onFieldBlur?.('confirmPassword')}
                disabled={loading}
                error={errors.confirmPassword}
            />

            <FormField
                label={
                    <>
                        <UiIcon icon={IoShieldCheckmarkOutline} className='register-form__locker-icon' />
                        Locker password
                    </>
                }
                description='Keep your locker password safe. You’ll need it to receive shared notes from other people.'
                hint='8–64 characters, no spaces'
                type='password'
                icon={IoKeyOutline}
                placeholder='Choose a password to keep safe'
                autoComplete='off'
                required
                value={lockerPassword}
                onValueChange={onLockerPasswordChange}
                onBlur={() => onFieldBlur?.('lockerPassword')}
                disabled={loading}
                error={errors.lockerPassword}
            />

            {errors.form && (
                <StyledText as='p' size='small' color='danger' role='alert'>
                    {errors.form.message}
                </StyledText>
            )}

            <ActionButton type='submit' disabled={loading}>
                {loading ? 'Creating account…' : 'Create account'}
            </ActionButton>
        </form>
    )
}

AccountRegistrationForm.propTypes = {
    email: PropTypes.string.isRequired,
    password: PropTypes.string.isRequired,
    confirmPassword: PropTypes.string.isRequired,
    lockerPassword: PropTypes.string.isRequired,
    onEmailChange: PropTypes.func.isRequired,
    onPasswordChange: PropTypes.func.isRequired,
    onConfirmPasswordChange: PropTypes.func.isRequired,
    onLockerPasswordChange: PropTypes.func.isRequired,
    onFieldBlur: PropTypes.func,
    onSubmit: PropTypes.func.isRequired,
    loading: PropTypes.bool,
    errors: PropTypes.shape({
        email: PropTypes.instanceOf(Error),
        password: PropTypes.instanceOf(Error),
        confirmPassword: PropTypes.instanceOf(Error),
        lockerPassword: PropTypes.instanceOf(Error),
        form: PropTypes.instanceOf(Error),
    }).isRequired,
}
