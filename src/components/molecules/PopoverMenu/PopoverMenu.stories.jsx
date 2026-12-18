import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import { IoLockClosedOutline, IoPeopleOutline } from 'react-icons/io5'
import { LuCopy, LuLogOut } from 'react-icons/lu'
import PopoverMenu from './PopoverMenu.jsx'

function Anchor({ children, paddingTop = 0 }) {
    return (
        <div style={{ height: 200, paddingTop }}>
            <div style={{ position: 'relative', display: 'inline-flex', width: 240 }}>
                <span
                    style={{
                        height: 28,
                        padding: '0 10px',
                        borderRadius: 6,
                        border: '1px solid #23252a',
                        color: '#d0d6e0',
                        fontSize: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                    }}
                >
                    Trigger
                </span>
                {children}
            </div>
        </div>
    )
}

function VisibilityMenu() {
    const [value, setValue] = useState('PRIVATE')
    return (
        <Anchor>
            <PopoverMenu
                variant='listbox'
                label='Visibility'
                onClose={() => {}}
                onSelect={setValue}
                items={[
                    { id: 'PRIVATE', label: 'Private', icon: IoLockClosedOutline, selected: value === 'PRIVATE' },
                    { id: 'SHARED', label: 'Shared', icon: IoPeopleOutline, selected: value === 'SHARED' },
                ]}
            />
        </Anchor>
    )
}

const meta = {
    title: 'Molecules/PopoverMenu',
    component: PopoverMenu,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
}

export default meta

export const Listbox = { render: () => <VisibilityMenu /> }

export const ActionsAbove = {
    render: () => (
        <Anchor paddingTop={150}>
            <PopoverMenu
                label='Account'
                placement='top'
                align='stretch'
                onClose={() => {}}
                onSelect={() => {}}
                header={
                    <>
                        <span>Public code</span>
                        <code style={{ color: '#fff', fontSize: 11 }}>KTvE13Zcgrmg</code>
                    </>
                }
                items={[
                    { id: 'copy', label: 'Copy public code', icon: LuCopy },
                    { type: 'separator' },
                    { id: 'logout', label: 'Log out', icon: LuLogOut },
                ]}
            />
        </Anchor>
    ),
}

export const KeyboardNavigation = {
    render: () => <VisibilityMenu />,
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement)
        await expect(canvas.getByRole('option', { name: 'Private' })).toHaveFocus()
        await userEvent.keyboard('{ArrowDown}')
        await expect(canvas.getByRole('option', { name: 'Shared' })).toHaveFocus()
        await userEvent.keyboard('{ArrowDown}')
        await expect(canvas.getByRole('option', { name: 'Private' })).toHaveFocus()
    },
}
