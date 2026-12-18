import PropTypes from 'prop-types'
import { IoInformationCircleOutline, IoKeyOutline } from 'react-icons/io5'
import { LuAtSign } from 'react-icons/lu'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import Popover from '../../atoms/Popover/Popover.jsx'
import TextInput from '../../atoms/TextInput/TextInput.jsx'
import './NoteRecipientEditor.scss'

export default function NoteRecipientEditor({
    publicCode,
    lockerPassword,
    onPublicCodeChange,
    onLockerPasswordChange,
    onClose,
}) {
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
            aria-label='Note recipient'
            onKeyDown={handleKeyDown}
        >
            <div className='recipient-editor__field'>
                <TextInput
                    variant='transparent'
                    value={publicCode}
                    onChange={onPublicCodeChange}
                    placeholder='Recipient public code'
                    aria-label='Recipient public code'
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
                    placeholder='Locker password'
                    aria-label='Recipient locker password'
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
                <span>Once sent, this note can’t be edited.</span>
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
