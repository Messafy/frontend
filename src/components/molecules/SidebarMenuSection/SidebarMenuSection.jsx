import PropTypes from 'prop-types'
import { useId } from 'react'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import './SidebarMenuSection.scss'

export default function SidebarMenuSection({ title, children }) {
    const titleId = useId()

    return (
        <div className='sidebar-section' role='group' aria-labelledby={titleId}>
            <div className='sidebar-section__header'>
                <StyledText as='span' size='small' color='secondary' id={titleId}>
                    {title}
                </StyledText>
            </div>
            {children}
        </div>
    )
}

SidebarMenuSection.propTypes = {
    title: PropTypes.string.isRequired,
    children: PropTypes.node,
}
