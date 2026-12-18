import './ClampedLabelList.scss'
import PropTypes from 'prop-types'
import { Children, useId, useState } from 'react'
import { IoChevronDown, IoChevronUp } from 'react-icons/io5'
import IconTextLabel from '../../atoms/IconTextLabel/IconTextLabel.jsx'
import { useTranslation } from 'react-i18next'

export default function ClampedLabelList({ children, maxLength = 5 }) {
    const { t } = useTranslation()
    const [expanded, setExpanded] = useState(false)
    const listId = useId()
    const labels = Children.toArray(children)
    const hiddenCount = labels.length - maxLength
    const visibleLabels = expanded || hiddenCount <= 0 ? labels : labels.slice(0, maxLength)

    return (
        <ul className='collection-labels' id={listId}>
            {visibleLabels.map(label => (
                <li key={label.key}>{label}</li>
            ))}
            {hiddenCount > 0 && (
                <li>
                    <IconTextLabel
                        className='collection-labels__more'
                        icon={expanded ? IoChevronUp : IoChevronDown}
                        text={expanded ? t('common.showLess') : t('common.showMore', { count: hiddenCount })}
                        aria-expanded={expanded}
                        aria-controls={listId}
                        onClick={() => setExpanded(isExpanded => !isExpanded)}
                    />
                </li>
            )}
        </ul>
    )
}

ClampedLabelList.propTypes = {
    children: PropTypes.node,
    maxLength: PropTypes.number,
}
