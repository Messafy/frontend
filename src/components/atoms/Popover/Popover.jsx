import PropTypes from 'prop-types'
import './Popover.scss'

export default function Popover({
    children,
    onClose,
    placement = 'bottom',
    align = 'start',
    arrow = true,
    sheetOnMobile = false,
    className = '',
    role = 'dialog',
    ...props
}) {
    const classes = [
        'popover',
        `popover--${placement}`,
        `popover--align-${align}`,
        arrow && 'popover--arrow',
        sheetOnMobile && 'popover--sheet',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    function handleKeyDown(event) {
        if (event.key === 'Escape') {
            event.stopPropagation()
            onClose()
        }
    }

    return (
        <>
            <div
                className={sheetOnMobile ? 'popover__backdrop popover__backdrop--sheet' : 'popover__backdrop'}
                onClick={onClose}
                aria-hidden='true'
            />
            <div className={classes} role={role} onKeyDown={handleKeyDown} {...props}>
                {sheetOnMobile && <span className='popover__grabber' aria-hidden='true' />}
                {children}
            </div>
        </>
    )
}

Popover.propTypes = {
    children: PropTypes.node,
    onClose: PropTypes.func.isRequired,
    placement: PropTypes.oneOf(['bottom', 'top']),
    align: PropTypes.oneOf(['start', 'end', 'stretch']),
    arrow: PropTypes.bool,
    sheetOnMobile: PropTypes.bool,
    className: PropTypes.string,
    role: PropTypes.string,
}
