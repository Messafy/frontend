import PropTypes from 'prop-types'
import './ProfileAvatar.scss'

export default function ProfileAvatar({ initial = null, label = null }) {
    const a11yProps = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }

    return (
        <div className='profile' {...a11yProps}>
            {initial && <span className='profile__initial'>{initial}</span>}
        </div>
    )
}

ProfileAvatar.propTypes = {
    initial: PropTypes.string,
    label: PropTypes.string,
}
