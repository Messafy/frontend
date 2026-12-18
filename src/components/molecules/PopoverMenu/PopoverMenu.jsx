import PropTypes from 'prop-types'
import { LuCheck } from 'react-icons/lu'
import Popover from '../../atoms/Popover/Popover.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import './PopoverMenu.scss'

const NAVIGATION_KEYS = {
    ArrowDown: (index, total) => (index + 1) % total,
    ArrowUp: (index, total) => (index - 1 + total) % total,
    Home: () => 0,
    End: (index, total) => total - 1,
}

export default function PopoverMenu({
    items,
    onSelect,
    onClose,
    label,
    variant = 'menu',
    header = null,
    placement = 'bottom',
    align = 'start',
    arrow = true,
    className = '',
}) {
    const isListbox = variant === 'listbox'
    const options = items.filter(item => item.type !== 'separator')
    const focusTarget = options.find(item => item.selected) ?? options[0]

    function handleKeyDown(event) {
        const move = NAVIGATION_KEYS[event.key]
        if (!move) {
            return
        }
        const buttons = [...event.currentTarget.querySelectorAll('.popover-menu__item')]
        const currentIndex = buttons.indexOf(document.activeElement)
        event.preventDefault()
        buttons[move(Math.max(currentIndex, 0), buttons.length)]?.focus()
    }

    return (
        <Popover
            onClose={onClose}
            placement={placement}
            align={align}
            arrow={arrow}
            role='presentation'
            className={['popover-menu', className].filter(Boolean).join(' ')}
        >
            {header && <div className='popover-menu__header'>{header}</div>}
            <ul
                className='popover-menu__list'
                role={isListbox ? 'listbox' : 'menu'}
                aria-label={label}
                onKeyDown={handleKeyDown}
            >
                {items.map((item, index) => {
                    if (item.type === 'separator') {
                        return <li key={`separator-${index}`} className='popover-menu__separator' role='separator' />
                    }
                    return (
                        <li key={item.id} role='none'>
                            <button
                                type='button'
                                role={isListbox ? 'option' : 'menuitem'}
                                aria-selected={isListbox ? Boolean(item.selected) : undefined}
                                className={['popover-menu__item', item.className].filter(Boolean).join(' ')}
                                onMouseDown={event => event.preventDefault()}
                                onClick={() => onSelect(item.id)}
                                autoFocus={item === focusTarget}
                            >
                                {item.icon && <UiIcon icon={item.icon} />}
                                <span className='popover-menu__label'>{item.label}</span>
                                {item.selected && <UiIcon icon={LuCheck} className='popover-menu__check' />}
                            </button>
                        </li>
                    )
                })}
            </ul>
        </Popover>
    )
}

PopoverMenu.propTypes = {
    items: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.string,
            type: PropTypes.oneOf(['item', 'separator']),
            label: PropTypes.node,
            icon: PropTypes.elementType,
            selected: PropTypes.bool,
            className: PropTypes.string,
        }),
    ).isRequired,
    onSelect: PropTypes.func.isRequired,
    onClose: PropTypes.func.isRequired,
    label: PropTypes.string.isRequired,
    variant: PropTypes.oneOf(['menu', 'listbox']),
    header: PropTypes.node,
    placement: PropTypes.oneOf(['bottom', 'top']),
    align: PropTypes.oneOf(['start', 'end', 'stretch']),
    arrow: PropTypes.bool,
    className: PropTypes.string,
}
