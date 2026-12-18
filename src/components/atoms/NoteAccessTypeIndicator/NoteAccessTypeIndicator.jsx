import PropTypes from 'prop-types'
import { IoLockClosedOutline, IoMailOutline, IoPeopleOutline, IoPaperPlaneOutline } from 'react-icons/io5'
import UiIcon from '../UiIcon/UiIcon.jsx'
import './NoteAccessTypeIndicator.scss'
import { useTranslation } from 'react-i18next'

const LABELS = {
    private: { text: 'access.private', icon: IoLockClosedOutline },
    sent: { text: 'access.sent', icon: IoPaperPlaneOutline },
    inbox: { text: 'access.inbox', icon: IoMailOutline },
    shared: { text: 'access.shared', icon: IoPeopleOutline },
}

export default function NoteAccessTypeIndicator({ type }) {
    const { t } = useTranslation()
    const label = LABELS[type] ?? LABELS.private

    return (
        <span className={`note-type-label note-type-label--${type}`} title={t(label.text)}>
            <UiIcon icon={label.icon} />
            <span className='note-type-label__text'>{t(label.text)}</span>
        </span>
    )
}

NoteAccessTypeIndicator.propTypes = {
    type: PropTypes.oneOf(['private', 'sent', 'inbox', 'shared']).isRequired,
}
