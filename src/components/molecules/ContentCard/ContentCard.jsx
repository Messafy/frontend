import PropTypes from 'prop-types'
import './ContentCard.scss'

export default function ContentCard({ as = 'div', children, className, ...props }) {
    const Element = as
    const classes = ['card', className].filter(Boolean).join(' ')

    return (
        <Element className={classes} {...props}>
            {children}
        </Element>
    )
}

ContentCard.propTypes = {
    as: PropTypes.elementType,
    children: PropTypes.node,
    className: PropTypes.string,
}
