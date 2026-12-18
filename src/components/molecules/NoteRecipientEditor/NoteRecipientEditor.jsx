import PropTypes from 'prop-types'
import { IoInformationCircleOutline, IoKeyOutline } from 'react-icons/io5'
import { LuAtSign } from 'react-icons/lu'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import Popover from '../../atoms/Popover/Popover.jsx'
import TextInput from '../../atoms/TextInput/TextInput.jsx'
import './NoteRecipientEditor.scss'
import { useTranslation } from 'react-i18next'

export default function NoteRecipientEditor({
    publicCode,
    lockerPassword,
    onPublicCodeChange,
    onLockerPasswordChange,
    onClose,
}) {
    const { t } = useTranslation()
    function handleKeyDown(event) {
        if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
            event.preventDefault()
            onClose()
        }
    }

    return (
        <Popover
            className='recipient-editor'
            sheetOnMobile
            onClose={onClose}
            aria-label={t('recipient.label')}
            onKeyDown={handleKeyDown}
        >
            <div className='recipient-editor__field'>
                <TextInput
                    variant='transparent'
                    value={publicCode}
                    onChange={onPublicCodeChange}
                    placeholder={t('recipient.publicCode')}
                    aria-label={t('recipient.publicCode')}
                    maxLength={12}
                    pattern='[A-Za-z0-9_-]{12}'
                    autoFocus
                >
                    <UiIcon icon={LuAtSign} />
                </TextInput>
            </div>
            <div className='recipient-editor__field'>
                <TextInput
                    variant='transparent'
                    type='password'
                    value={lockerPassword}
                    onChange={onLockerPasswordChange}
                    placeholder={t('recipient.lockerPassword')}
                    aria-label={t('recipient.lockerPasswordLabel')}
                    minLength={8}
                    maxLength={64}
                    data-form-type='other'
                    data-lpignore='true'
                >
                    <UiIcon icon={IoKeyOutline} />
                </TextInput>
            </div>
            <p className='recipient-editor__notice'>
                <UiIcon icon={IoInformationCircleOutline} />
                <span>{t('recipient.notice')}</span>
            </p>
        </Popover>
    )
}

NoteRecipientEditor.propTypes = {
    publicCode: PropTypes.string.isRequired,
    lockerPassword: PropTypes.string.isRequired,
    onPublicCodeChange: PropTypes.func.isRequired,
    onLockerPasswordChange: PropTypes.func.isRequired,
    onClose: PropTypes.func.isRequired,
}
