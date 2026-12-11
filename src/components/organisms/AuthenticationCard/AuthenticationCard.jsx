import PropTypes from 'prop-types'
import { useId } from 'react'
import AuthenticationPageHeader from '../../molecules/AuthenticationPageHeader/AuthenticationPageHeader.jsx'
import './AuthenticationCard.scss'

export default function AuthenticationCard({ title, subtitle, footer, children }) {
    const titleId = useId()

    return (
        <section className='auth-card' aria-labelledby={titleId}>
            <AuthenticationPageHeader title={title} subtitle={subtitle} titleId={titleId} />
            {children}
            {footer}
        </section>
    )
}

AuthenticationCard.propTypes = {
    title: PropTypes.string.isRequired,
    subtitle: PropTypes.string,
    footer: PropTypes.node,
    children: PropTypes.node.isRequired,
}
