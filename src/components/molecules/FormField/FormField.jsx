import PropTypes from 'prop-types'
import { useId, useState } from 'react'
import { IoEyeOffOutline, IoEyeOutline } from 'react-icons/io5'
import TextInput from '../../atoms/TextInput/TextInput.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import './FormField.scss'
import { useTranslation } from 'react-i18next'

export default function FormField({
    label,
    description,
    hint,
    error = null,
    icon = null,
    type = 'text',
    onValueChange,
    className,
    ...inputProps
}) {
    const { t } = useTranslation()
    const inputId = useId()
    const descriptionId = `${inputId}-description`
    const messageId = `${inputId}-message`
    const [isRevealed, setIsRevealed] = useState(false)
    const isPassword = type === 'password'
    const message = error?.message ?? hint
    const describedBy = [description && descriptionId, message && messageId].filter(Boolean).join(' ') || undefined
    const classes = ['form-field', className].filter(Boolean).join(' ')

    return (
        <div className={classes}>
            <StyledText as='label' size='small' color='secondary' className='form-field__label' htmlFor={inputId}>
                {label}
            </StyledText>

            {description && (
                <StyledText as='p' size='small' color='muted' className='form-field__description' id={descriptionId}>
                    {description}
                </StyledText>
            )}

            <TextInput
                {...inputProps}
                id={inputId}
                type={isPassword && isRevealed ? 'text' : type}
                {...(isPassword && { autoCapitalize: 'none' })}
                error={error}
                aria-describedby={describedBy}
                onChange={event => onValueChange?.(event.target.value)}
                endAdornment={
                    isPassword && (
                        <button
                            className='form-field__reveal'
                            type='button'
                            aria-label={isRevealed ? t('common.hidePassword') : t('common.showPassword')}
                            aria-pressed={isRevealed}
                            onClick={() => setIsRevealed(revealed => !revealed)}
                        >
                            <UiIcon icon={isRevealed ? IoEyeOffOutline : IoEyeOutline} />
                        </button>
                    )
                }
            >
                {icon && <UiIcon icon={icon} />}
            </TextInput>

            {message && (
                <StyledText
                    as='p'
                    size='small'
                    color={error ? 'danger' : 'muted'}
                    className='form-field__message'
                    id={messageId}
                    role={error ? 'alert' : undefined}
                >
                    {message}
                </StyledText>
            )}
        </div>
    )
}

FormField.propTypes = {
    label: PropTypes.node.isRequired,
    description: PropTypes.node,
    hint: PropTypes.string,
    error: PropTypes.instanceOf(Error),
    icon: PropTypes.elementType,
    type: PropTypes.string,
    onValueChange: PropTypes.func,
    className: PropTypes.string,
}
