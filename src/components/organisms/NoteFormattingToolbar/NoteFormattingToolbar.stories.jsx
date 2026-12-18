import { expect, userEvent, within } from 'storybook/test'
import NoteFormattingToolbar from './NoteFormattingToolbar.jsx'

const meta = {
    title: 'Organisms/NoteFormattingToolbar',
    component: NoteFormattingToolbar,
    tags: ['autodocs'],
    args: { onFormat: () => {}, activeFormats: ['paragraph'] },
}

export default meta

export const Default = {}
export const BoldActive = { args: { activeFormats: ['paragraph', 'bold'] } }
export const HeadingActive = { args: { activeFormats: ['heading2'] } }
export const TaskListActive = { args: { activeFormats: ['paragraph', 'task'] } }
export const BlockMenuOpen = {
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole('button', { name: /Block type/ }))
    },
}
export const KeyboardNavigation = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement)
        await userEvent.tab()
        await expect(canvas.getByRole('button', { name: /Block type/ })).toHaveFocus()
        await userEvent.keyboard('{ArrowRight}')
        await expect(canvas.getByRole('button', { name: 'Bold' })).toHaveFocus()
        await userEvent.keyboard('{End}')
        await expect(canvas.getByRole('button', { name: 'Divider' })).toHaveFocus()
        await userEvent.keyboard('{ArrowRight}')
        await expect(canvas.getByRole('button', { name: /Block type/ })).toHaveFocus()
    },
}
export const Mobile = {
    globals: { viewport: { value: 'mobile1', isRotated: false } },
}
