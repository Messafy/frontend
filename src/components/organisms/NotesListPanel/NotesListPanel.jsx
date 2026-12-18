import PropTypes from 'prop-types'
import { memo, useEffect, useRef, useState } from 'react'
import { IoAdd } from 'react-icons/io5'
import { IoSearch } from 'react-icons/io5'
import { LuMenu, LuX } from 'react-icons/lu'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import TextInput from '../../atoms/TextInput/TextInput.jsx'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import ActionButton from '../../atoms/ActionButton/ActionButton.jsx'
import NoteCard from '../NoteCard/NoteCard.jsx'

import './NotesListPanel.scss'

import NoteModel from '../../../models/Note.js'
import { MODIFIER_LABEL, getShortcutKey } from '../../../utils/noteShortcuts.js'
import { useTranslation } from 'react-i18next'

const SEARCH_SHORTCUT_KEY = 'k'

function NotesListPanel({
    title,
    notes,
    selectedNoteId,
    accountId,
    onSelectNote,
    onCreateNote,
    onTogglePin,
    onOpenNavigation,
}) {
    const [searchQuery, setSearchQuery] = useState('')
    const { t } = useTranslation()
    const searchRef = useRef(null)
    const [visibleCount, setVisibleCount] = useState(5)
    const normalizedQuery = searchQuery.trim().toLowerCase()
    const visibleNotes = normalizedQuery
        ? notes.filter(note =>
              [note.title, note.content, ...(note.tags ?? [])].some(value =>
                  String(value).toLowerCase().includes(normalizedQuery),
              ),
          )
        : notes
    const notesToRender = visibleNotes.slice(0, visibleCount)
    const hasMoreNotes = notesToRender.length < visibleNotes.length
    const noteCountLabel = t('list.count', { count: visibleNotes.length })

    useEffect(() => {
        function handleKeyDown(event) {
            if (getShortcutKey(event) !== SEARCH_SHORTCUT_KEY) {
                return
            }
            event.preventDefault()
            searchRef.current?.focus()
            searchRef.current?.select()
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [])

    function handleSearchKeyDown(event) {
        if (event.key === 'Escape' && searchQuery) {
            event.preventDefault()
            setSearchQuery('')
        }
    }

    return (
        <section className='note-list' aria-labelledby='note-list-title'>
            <header className='note-list__header'>
                <div className='note-list__header-row'>
                    {onOpenNavigation && (
                        <ActionButton
                            variant='icon'
                            className='note-list__menu-button'
                            aria-label={t('list.openNavigation')}
                            onClick={onOpenNavigation}
                        >
                            <UiIcon icon={LuMenu} />
                        </ActionButton>
                    )}
                    <div className='note-list__title'>
                        <StyledText as='h2' size='display' weight='semibold' id='note-list-title'>
                            {title}
                        </StyledText>
                        <StyledText as='span' size='small' color='secondary'>
                            {noteCountLabel}
                        </StyledText>
                    </div>
                    <ActionButton icon={IoAdd} className='note-list__new-note-button' compact onClick={onCreateNote}>
                        {t('list.newNote')}
                    </ActionButton>
                </div>
                <div className='note-list__search'>
                    <TextInput
                        ref={searchRef}
                        placeholder={t('list.search')}
                        aria-label={t('list.searchLabel')}
                        type='search'
                        value={searchQuery}
                        onChange={event => setSearchQuery(event.target.value)}
                        onKeyDown={handleSearchKeyDown}
                    >
                        <UiIcon icon={IoSearch} />
                    </TextInput>
                    {searchQuery ? (
                        <button
                            type='button'
                            className='note-list__search-clear'
                            aria-label={t('list.clearSearchText')}
                            onClick={() => {
                                setSearchQuery('')
                                searchRef.current?.focus()
                            }}
                        >
                            <UiIcon icon={LuX} />
                        </button>
                    ) : (
                        <kbd aria-hidden='true'>{MODIFIER_LABEL}K</kbd>
                    )}
                </div>
            </header>

            <div className='note-list__items'>
                {visibleNotes.length === 0 && (
                    <div className='note-list__empty' role='status'>
                        {normalizedQuery ? (
                            <>
                                <StyledText as='p' size='body' color='secondary'>
                                    {t('list.noMatches', { query: searchQuery.trim() })}
                                </StyledText>
                                <ActionButton
                                    variant='ghost'
                                    className='note-list__clear-search'
                                    onClick={() => setSearchQuery('')}
                                >
                                    {t('list.clearSearch')}
                                </ActionButton>
                            </>
                        ) : (
                            <>
                                <StyledText as='p' size='body' color='secondary'>
                                    {t('list.empty')}
                                </StyledText>
                                <StyledText as='p' size='small' color='muted'>
                                    {t('list.emptyHint')}
                                </StyledText>
                            </>
                        )}
                    </div>
                )}
                {notesToRender.map(note => (
                    <NoteCard
                        key={note.id}
                        selected={note.id === selectedNoteId}
                        accountId={accountId}
                        onSelect={() => onSelectNote(note)}
                        onTogglePin={onTogglePin ? () => onTogglePin(note) : undefined}
                        {...note}
                    />
                ))}
                {hasMoreNotes && (
                    <ActionButton
                        variant='ghost'
                        className='note-list__see-more'
                        onClick={() => setVisibleCount(count => count + 5)}
                    >
                        {t('list.seeMore')}
                    </ActionButton>
                )}
            </div>
        </section>
    )
}

NotesListPanel.propTypes = {
    title: PropTypes.string.isRequired,
    notes: PropTypes.arrayOf(PropTypes.instanceOf(NoteModel)).isRequired,
    selectedNoteId: PropTypes.string,
    accountId: PropTypes.string,
    onSelectNote: PropTypes.func.isRequired,
    onCreateNote: PropTypes.func.isRequired,
    onTogglePin: PropTypes.func,
    onOpenNavigation: PropTypes.func,
}

export default memo(NotesListPanel)
