import ProfileAvatar from './ProfileAvatar.jsx'

const meta = {
    title: 'Atoms/ProfileAvatar',
    component: ProfileAvatar,
    tags: ['autodocs'],
    args: { initial: 'L' },
}

export default meta

export const WithInitial = {}
export const Empty = { args: { initial: null } }
export const WithLabel = { args: { initial: 'A', label: 'ana@messafy.app' } }
