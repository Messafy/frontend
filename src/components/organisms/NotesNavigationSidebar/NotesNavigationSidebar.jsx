import { memo, useEffect, useState } from 'react'
import IconTextLabel from '../../atoms/IconTextLabel/IconTextLabel.jsx'
import ProfileAvatar from '../../atoms/ProfileAvatar/ProfileAvatar.jsx'
import StyledText from '../../atoms/StyledText/StyledText.jsx'
import UiIcon from '../../atoms/UiIcon/UiIcon.jsx'
import ClampedLabelList from '../../molecules/ClampedLabelList/ClampedLabelList.jsx'
import SidebarMenuSection from '../../molecules/SidebarMenuSection/SidebarMenuSection.jsx'
import PopoverMenu from '../../molecules/PopoverMenu/PopoverMenu.jsx'
import { LANDING_URL } from '../../../config/landingUrl.js'
import { IoDocumentTextOutline, IoMailOutline, IoPaperPlaneOutline, IoTrashOutline } from 'react-icons/io5'
import { LuCheck, LuChevronsUpDown, LuCopy, LuLogOut } from 'react-icons/lu'
import { MdOutlinePushPin } from 'react-icons/md'
import './NotesNavigationSidebar.scss'
import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'

const MY_NOTES_FILTERS = [
    { id: 'all', icon: IoDocumentTextOutline, text: 'filters.all' },
    { id: 'pinned', icon: MdOutlinePushPin, text: 'filters.pinned' },
    { id: 'trash', icon: IoTrashOutline, text: 'filters.trash' },
]

const SHARED_FILTERS = [
    { id: 'inbox', icon: IoMailOutline, text: 'filters.inbox' },
    { id: 'sent', icon: IoPaperPlaneOutline, text: 'filters.sent' },
]

const COPIED_FEEDBACK_MS = 1500

function NotesNavigationSidebar({
    activeFilter,
    onSelectFilter,
    account,
    counts = {},
    onLogout,
    isOpen = false,
    onClose,
}) {
    const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)
    const [isCopied, setIsCopied] = useState(false)
    const { t } = useTranslation()
    const email = account?.email ?? t('sidebar.account')
    const publicCode = account?.publicCode

    useEffect(() => {
        if (!isCopied) {
            return undefined
        }
        const timeout = setTimeout(() => setIsCopied(false), COPIED_FEEDBACK_MS)
        return () => clearTimeout(timeout)
    }, [isCopied])

    useEffect(() => {
        if (!isOpen || !onClose) {
            return undefined
        }
        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                onClose()
            }
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [isOpen, onClose])

    async function handleCopyCode() {
        try {
            await navigator.clipboard.writeText(publicCode)
            setIsCopied(true)
        } catch (error) {
            console.error('Error copying public code:', error)
        }
    }

    function handleLogout() {
        setIsAccountMenuOpen(false)
        onLogout()
    }

    function handleAccountAction(action) {
        if (action === 'copy') {
            handleCopyCode()
        }
        if (action === 'logout') {
            handleLogout()
        }
    }

    const accountItems = [
        ...(publicCode
            ? [
                  {
                      id: 'copy',
                      icon: isCopied ? LuCheck : LuCopy,
                      label: (
                          <span aria-live='polite'>{isCopied ? t('sidebar.copied') : t('sidebar.copyPublicCode')}</span>
                      ),
                  },
              ]
            : []),
        ...(publicCode && onLogout ? [{ type: 'separator' }] : []),
        ...(onLogout ? [{ id: 'logout', icon: LuLogOut, label: t('sidebar.logout') }] : []),
    ]

    function renderFilter(filter) {
        const isActive = activeFilter === filter.id
        const count = counts[filter.id]
        const isInboxBadge = filter.id === 'inbox' && count > 0

        return (
            <IconTextLabel
                key={filter.id}
                className={isActive ? 'label--active' : ''}
                icon={filter.icon}
                text={t(filter.text)}
                trailing={isInboxBadge ? <span className='sidebar__badge'>{count}</span> : (count ?? null)}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectFilter(filter.id)}
            />
        )
    }

    return (
        <>
            {isOpen && <div className='sidebar__backdrop' onClick={onClose} aria-hidden='true' />}
            <aside className={isOpen ? 'sidebar sidebar--open' : 'sidebar'}>
                <div className='sidebar__content'>
                    <a className='sidebar__brand' href={LANDING_URL} aria-label={t('sidebar.home')}>
                        <img className='sidebar__logo' src='/messafy_logo.webp' alt='' width='91' height='22' />
                    </a>

                    <nav className='sidebar__nav' aria-label={t('sidebar.navigation')}>
                        <ClampedLabelList maxLength={3}>{MY_NOTES_FILTERS.map(renderFilter)}</ClampedLabelList>

                        <SidebarMenuSection title={t('sidebar.shared')}>
                            <ClampedLabelList maxLength={3}>{SHARED_FILTERS.map(renderFilter)}</ClampedLabelList>
                        </SidebarMenuSection>
                    </nav>

                    <div className='sidebar__bottom'>
                        {isAccountMenuOpen && (
                            <PopoverMenu
                                label={t('sidebar.account')}
                                placement='top'
                                align='stretch'
                                className='sidebar__menu'
                                onClose={() => setIsAccountMenuOpen(false)}
                                onSelect={handleAccountAction}
                                header={
                                    publicCode && (
                                        <>
                                            <span>{t('sidebar.publicCode')}</span>
                                            <code>{publicCode}</code>
                                        </>
                                    )
                                }
                                items={accountItems}
                            />
                        )}
                        <button
                            type='button'
                            className='sidebar__profile'
                            aria-haspopup='menu'
                            aria-expanded={isAccountMenuOpen}
                            onClick={() => setIsAccountMenuOpen(open => !open)}
                        >
                            <ProfileAvatar initial={account?.email?.charAt(0).toUpperCase() || null} />
                            <span className='sidebar__profile-text'>
                                <StyledText as='span' size='small' weight='semibold'>
                                    {email}
                                </StyledText>
                                <StyledText as='span' size='small' color='muted'>
                                    {publicCode ?? t('sidebar.privateAccount')}
                                </StyledText>
                            </span>
                            <UiIcon icon={LuChevronsUpDown} className='sidebar__profile-chevron' />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    )
}

export default memo(NotesNavigationSidebar)

NotesNavigationSidebar.propTypes = {
    activeFilter: PropTypes.oneOf(['all', 'pinned', 'sent', 'inbox', 'trash']).isRequired,
    onSelectFilter: PropTypes.func.isRequired,
    account: PropTypes.shape({
        email: PropTypes.string,
        publicCode: PropTypes.string,
    }),
    counts: PropTypes.objectOf(PropTypes.number),
    onLogout: PropTypes.func,
    isOpen: PropTypes.bool,
    onClose: PropTypes.func,
}
