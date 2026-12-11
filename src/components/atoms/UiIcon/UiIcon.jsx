import PropTypes from 'prop-types'
import './UiIcon.scss'

export default function UiIcon({ icon: IconComponent, className = '', ...props }) {
    const classes = ['icon', className].filter(Boolean).join(' ')
    const isLabelled = Boolean(props['aria-label'] || props['aria-labelledby'])
    const a11yProps = isLabelled ? { role: 'img' } : { 'aria-hidden': true, focusable: false }

    return <IconComponent className={classes} {...a11yProps} {...props} />
}

UiIcon.propTypes = {
    icon: PropTypes.elementType.isRequired,
    className: PropTypes.string,
}
