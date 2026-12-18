import './TagList.scss'
import PropTypes from 'prop-types'
import { Children, useLayoutEffect, useRef, useState } from 'react'
import RemovableTag from '../../atoms/RemovableTag/RemovableTag.jsx'

export default function TagList({ children, maxLength = 5 }) {
    const tags = Children.toArray(children)
    const candidates = tags.slice(0, maxLength)
    const tagsKey = tags.map(tag => tag.key).join('|')
    const listRef = useRef(null)
    const measureRef = useRef(null)
    const [visibleCount, setVisibleCount] = useState(candidates.length)

    useLayoutEffect(() => {
        const list = listRef.current
        const measure = measureRef.current
        if (!list || !measure) return

        const fit = () => {
            const available = list.clientWidth
            const gap = parseFloat(getComputedStyle(list).columnGap) || 0
            const items = [...measure.children]
            const counterWidth = items.at(-1).getBoundingClientRect().width
            const widths = items.slice(0, -1).map(item => item.getBoundingClientRect().width)

            let used = 0
            let count = 0
            for (let index = 0; index < widths.length; index++) {
                const next = used + (index > 0 ? gap : 0) + widths[index]
                const reserve = index + 1 < tags.length ? gap + counterWidth : 0
                if (next + reserve > available) break
                used = next
                count = index + 1
            }

            setVisibleCount(Math.max(count, Math.min(1, widths.length)))
        }

        fit()
        const observer = new ResizeObserver(fit)
        observer.observe(list)
        return () => observer.disconnect()
    }, [tagsKey, maxLength, tags.length])

    const hiddenCount = tags.length - Math.min(visibleCount, candidates.length)

    return (
        <div className='collection-tags'>
            <ul className='collection-tags__list' ref={listRef}>
                {candidates.slice(0, visibleCount).map(tag => (
                    <li key={tag.key}>{tag}</li>
                ))}
                {hiddenCount > 0 && (
                    <li className='collection-tags__more' aria-label={`${hiddenCount} more tags`}>
                        <RemovableTag>+{hiddenCount}</RemovableTag>
                    </li>
                )}
            </ul>
            <div className='collection-tags__measure' ref={measureRef} aria-hidden='true'>
                {candidates.map(tag => (
                    <span key={tag.key}>{tag}</span>
                ))}
                <span>
                    <RemovableTag>+{tags.length}</RemovableTag>
                </span>
            </div>
        </div>
    )
}

TagList.propTypes = {
    children: PropTypes.node,
    maxLength: PropTypes.number,
}
