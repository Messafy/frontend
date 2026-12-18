import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import NotesNavigationSidebar from './NotesNavigationSidebar.jsx'

const counts = { all: 12, pinned: 3, trash: 2, inbox: 2, sent: 5 }

function Sidebar({ initialFilter, account, counts, withLogout = true, initiallyOpen = false }) {
    const [filter, setFilter] = useState(initialFilter)
    const [isOpen, setIsOpen] = useState(initiallyOpen)

    return (
        <div style={{ width: 260, height: 560, display: 'flex' }}>
            <NotesNavigationSidebar
                activeFilter={filter}
                onSelectFilter={setFilter}
                account={account}
                counts={counts}
                onLogout={withLogout ? () => {} : undefined}
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
            />
        </div>
    )
}

const meta = {
    title: 'Organisms/NotesNavigationSidebar',
    component: NotesNavigationSidebar,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: { initialFilter: 'all', account: { email: 'luis@example.com', publicCode: 'ABC123XYZ789' }, counts },
    render: args => <Sidebar {...args} />,
}

export default meta

export const Default = {}
export const InboxSelected = { args: { initialFilter: 'inbox' } }
export const EmptyInbox = { args: { counts: { ...counts, inbox: 0 } } }
export const LogoLinksToLanding = {
    play: async ({ canvasElement }) => {
        const logo = within(canvasElement).getByRole('link', { name: 'Messafy home' })
        await expect(logo).toHaveAttribute('href', expect.stringMatching(/^https?:\/\//))
    },
}
export const WithoutCounts = { args: { counts: undefined } }
export const WithoutAccount = { args: { account: undefined } }
export const AccountMenuOpen = {
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole('button', { name: /luis@example.com/ }))
    },
}
export const MobileDrawer = {
    args: { initiallyOpen: true },
    globals: { viewport: { value: 'mobile1', isRotated: false } },
}
