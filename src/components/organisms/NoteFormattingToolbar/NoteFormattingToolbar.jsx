import { useState } from 'react'
import PropTypes from 'prop-types'
import ActionButton from '../../atoms/ActionButton/ActionButton.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import PopoverMenu from '../../molecules/PopoverMenu/PopoverMenu.jsx'
import {
    LuBold,
    LuChevronDown,
    LuCode,
    LuHeading1,
    LuHeading2,
    LuHeading3,
    LuItalic,
    LuList,
    LuListChecks,
    LuListOrdered,
    LuMinus,
    LuPilcrow,
    LuSquareCode,
    LuStrikethrough,
    LuTextQuote,
    LuUnderline,
} from 'react-icons/lu'
import { FORMAT_SHORTCUTS, formatShortcut, getAriaKeyShortcuts } from '../../../utils/noteShortcuts.js'
import './NoteFormattingToolbar.scss'
import { useTranslation } from 'react-i18next'

const BLOCK_TYPES = [
    { id: 'paragraph', icon: LuPilcrow, label: 'toolbar.paragraph' },
    { id: 'heading1', icon: LuHeading1, label: 'toolbar.heading1' },
    { id: 'heading2', icon: LuHeading2, label: 'toolbar.heading2' },
    { id: 'heading3', icon: LuHeading3, label: 'toolbar.heading3' },
]

const ACTION_GROUPS = [
    [
        { id: 'bold', icon: LuBold, label: 'toolbar.bold' },
        { id: 'italic', icon: LuItalic, label: 'toolbar.italic' },
        { id: 'underline', icon: LuUnderline, label: 'toolbar.underline' },
        { id: 'strike', icon: LuStrikethrough, label: 'toolbar.strike' },
        { id: 'code', icon: LuCode, label: 'toolbar.code' },
    ],
    [
        { id: 'bullet', icon: LuList, label: 'toolbar.bullet' },
        { id: 'ordered', icon: LuListOrdered, label: 'toolbar.ordered' },
        { id: 'task', icon: LuListChecks, label: 'toolbar.task' },
        { id: 'quote', icon: LuTextQuote, label: 'toolbar.quote' },
        { id: 'codeBlock', icon: LuSquareCode, label: 'toolbar.codeBlock' },
        { id: 'divider', icon: LuMinus, label: 'toolbar.divider', toggle: false },
    ],
]

const NAVIGATION_KEYS = {
    ArrowRight: (index, total) => (index + 1) % total,
    ArrowLeft: (index, total) => (index - 1 + total) % total,
    Home: () => 0,
    End: (index, total) => total - 1,
}

const ITEM_SELECTOR = '[data-toolbar-item]'

function withShortcut(label, shortcut) {
    return shortcut ? `${label} · ${formatShortcut(shortcut)}` : label
}

function keepEditorSelection(event) {
    event.preventDefault()
}

export default function NoteFormattingToolbar({ onFormat, activeFormats = [], className = '' }) {
    const [focusedItem, setFocusedItem] = useState('blockType')
    const [isBlockMenuOpen, setIsBlockMenuOpen] = useState(false)
    const { t } = useTranslation()
    const active = new Set(activeFormats)
    const currentBlock = BLOCK_TYPES.find(type => active.has(type.id)) ?? BLOCK_TYPES[0]

    function handleKeyDown(event) {
        const move = NAVIGATION_KEYS[event.key]
        if (!move || isBlockMenuOpen) {
            return
        }

        const items = [...event.currentTarget.querySelectorAll(ITEM_SELECTOR)]
        const currentIndex = items.indexOf(document.activeElement)
        if (currentIndex === -1) {
            return
        }

        event.preventDefault()
        const next = items[move(currentIndex, items.length)]
        setFocusedItem(next.dataset.toolbarItem)
        next.focus()
    }

    function handleSelectBlock(id) {
        setIsBlockMenuOpen(false)
        onFormat(id)
    }

    function itemProps(id) {
        return {
            'data-toolbar-item': id,
            tabIndex: focusedItem === id ? 0 : -1,
            onFocus: () => setFocusedItem(id),
            onMouseDown: keepEditorSelection,
        }
    }

    return (
        <div
            className={['note-editor-toolbar', className].filter(Boolean).join(' ')}
            role='toolbar'
            aria-label={t('toolbar.label')}
            onKeyDown={handleKeyDown}
        >
            <div className='note-editor-toolbar__block'>
                <button
                    type='button'
                    className='note-editor-toolbar__block-button'
                    aria-haspopup='listbox'
                    aria-expanded={isBlockMenuOpen}
                    aria-label={t('toolbar.blockTypeValue', { value: t(currentBlock.label) })}
                    onClick={() => setIsBlockMenuOpen(open => !open)}
                    {...itemProps('blockType')}
                >
                    <UiIcon icon={currentBlock.icon} />
                    <span>{t(currentBlock.label)}</span>
                    <UiIcon icon={LuChevronDown} className='note-editor-toolbar__block-chevron' />
                </button>
                {isBlockMenuOpen && (
                    <PopoverMenu
                        variant='listbox'
                        label={t('toolbar.blockType')}
                        className='note-editor-toolbar__menu'
                        onClose={() => setIsBlockMenuOpen(false)}
                        onSelect={handleSelectBlock}
                        items={BLOCK_TYPES.map(type => ({
                            id: type.id,
                            icon: type.icon,
                            label: t(type.label),
                            selected: type.id === currentBlock.id,
                            className: `note-editor-toolbar__menu-option--${type.id}`,
                        }))}
                    />
                )}
            </div>

            {ACTION_GROUPS.map((group, groupIndex) => (
                <div className='note-editor-toolbar__group' key={groupIndex}>
                    <span className='note-editor-toolbar__separator' aria-hidden='true' />
                    {group.map(action => {
                        const shortcut = FORMAT_SHORTCUTS[action.id]
                        const isToggle = action.toggle !== false
                        return (
                            <ActionButton
                                key={action.id}
                                variant='icon'
                                className={
                                    active.has(action.id)
                                        ? 'note-editor-toolbar__action note-editor-toolbar__action--active'
                                        : 'note-editor-toolbar__action'
                                }
                                aria-label={t(action.label)}
                                aria-pressed={isToggle ? active.has(action.id) : undefined}
                                aria-keyshortcuts={shortcut ? getAriaKeyShortcuts(shortcut) : undefined}
                                title={withShortcut(t(action.label), shortcut)}
                                onClick={() => onFormat(action.id)}
                                {...itemProps(action.id)}
                            >
                                <UiIcon icon={action.icon} />
                            </ActionButton>
                        )
                    })}
                </div>
            ))}
        </div>
    )
}

NoteFormattingToolbar.propTypes = {
    onFormat: PropTypes.func.isRequired,
    activeFormats: PropTypes.arrayOf(PropTypes.string),
    className: PropTypes.string,
}
