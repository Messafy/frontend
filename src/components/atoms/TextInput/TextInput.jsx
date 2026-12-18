import PropTypes from 'prop-types'
import './TextInput.scss'

const NO_CAPITALIZE_TYPES = ['email', 'password', 'search', 'url']

export default function TextInput({
    children,
    endAdornment = null,
    error = null,
    variant,
    className,
    type = 'text',
    ...props
}) {
    const classes = ['input', className, error && 'input--error', variant && `input--${variant}`]
        .filter(Boolean)
        .join(' ')

    return (
        <label className={classes}>
            {children}
            <input
                className='input__control'
                type={type}
                autoCapitalize={NO_CAPITALIZE_TYPES.includes(type) ? 'none' : 'sentences'}
                autoComplete='off'
                spellCheck={false}
                aria-invalid={Boolean(error)}
                {...props}
            />
            {endAdornment}
        </label>
    )
}

TextInput.propTypes = {
    children: PropTypes.node,
    endAdornment: PropTypes.node,
    error: PropTypes.instanceOf(Error),
    variant: PropTypes.oneOf(['compact', 'transparent']),
    className: PropTypes.string,
    type: PropTypes.string,
    placeholder: PropTypes.string,
}
