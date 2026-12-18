import PropTypes from 'prop-types'
import { IoKeyOutline, IoLockClosedOutline, IoMailOutline, IoShieldCheckmarkOutline } from 'react-icons/io5'
import FormField from '../../molecules/FormField/FormField.jsx'
import ActionButton from '../../atoms/ActionButton/ActionButton.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import './AccountRegistrationForm.scss'
import { useTranslation } from 'react-i18next'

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
    const { t } = useTranslation()
    return (
        <form className='register-form' noValidate aria-busy={loading} onSubmit={onSubmit}>
            <FormField
                label={t('auth.email')}
                type='email'
                icon={IoMailOutline}
                placeholder={t('auth.emailPlaceholder')}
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
                label={t('auth.password')}
                type='password'
                icon={IoLockClosedOutline}
                placeholder='••••••••'
                autoComplete='new-password'
                hint={t('auth.register.passwordHint')}
                required
                value={password}
                onValueChange={onPasswordChange}
                onBlur={() => onFieldBlur?.('password')}
                disabled={loading}
                error={errors.password}
            />

            <FormField
                label={t('auth.register.confirmPassword')}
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
                        {t('auth.register.lockerPassword')}
                    </>
                }
                description={t('auth.register.lockerDescription')}
                hint={t('auth.register.lockerHint')}
                type='password'
                icon={IoKeyOutline}
                placeholder={t('auth.register.lockerPlaceholder')}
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
                {loading ? t('auth.register.submitting') : t('auth.register.submit')}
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
