import PropTypes from 'prop-types'
import StyledText from '../StyledText/StyledText.jsx'
import { formatDate } from '../../../utils/dateFormat.js'

export default function FormattedDate({ date, type = 'reduce' }) {
    if (!date) return null

    const safeType = type === 'complete' ? 'complete' : 'reduce'
    const formattedDate = formatDate(date, safeType)

    if (!formattedDate) return null

    return (
        <StyledText as='time' className='date' dateTime={date} size='small' weight='semibold' color='muted'>
            {formattedDate}
        </StyledText>
    )
}

FormattedDate.propTypes = {
    date: PropTypes.string,
    type: PropTypes.oneOf(['reduce', 'complete']),
}
