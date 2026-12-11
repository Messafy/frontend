import PropTypes from 'prop-types'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import NavigationLink from '../../atoms/NavigationLink/NavigationLink.jsx'

export default function AuthFooterMessage({ prompt, linkLabel, href }) {
    return (
        <StyledText as='p' size='small' color='secondary' align='center'>
            {prompt} <NavigationLink href={href}>{linkLabel}</NavigationLink>
        </StyledText>
    )
}

AuthFooterMessage.propTypes = {
    prompt: PropTypes.string.isRequired,
    linkLabel: PropTypes.string.isRequired,
    href: PropTypes.string.isRequired,
}
