import PropTypes from 'prop-types'
import UiIcon from '../UiIcon/UiIcon.jsx'
import './ActionButton.scss'

export default function ActionButton({
    children,
    icon = null,
    variant = 'primary',
    type = 'button',
    compact = false,
    className = '',
    ...props
}) {
    const classes = ['button', `button--${variant}`, compact && icon && 'button--compact', className]
        .filter(Boolean)
        .join(' ')
    const isPlainLabel = typeof children === 'string' || typeof children === 'number'

    return (
        <button className={classes} type={type} {...props}>
            {icon ? <UiIcon icon={icon} /> : null}
            {isPlainLabel ? <span className='button__label'>{children}</span> : children}
        </button>
    )
}

ActionButton.propTypes = {
    children: PropTypes.node,
    icon: PropTypes.elementType,
    variant: PropTypes.oneOf(['primary', 'secondary', 'save', 'ghost', 'icon']),
    type: PropTypes.string,
    compact: PropTypes.bool,
    className: PropTypes.string,
}
