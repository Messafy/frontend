import AuthenticationPageHeader from './AuthenticationPageHeader.jsx'

const meta = {
    title: 'Molecules/AuthenticationPageHeader',
    component: AuthenticationPageHeader,
    tags: ['autodocs'],
    args: { title: 'Welcome back', subtitle: 'Sign in to continue writing your notes.' },
    decorators: [
        Story => (
            <div style={{ width: 420 }}>
                <Story />
            </div>
        ),
    ],
}

export default meta

export const Login = {}
export const Registration = { args: { title: 'Create your account', subtitle: 'Sign up to start writing your notes.' } }
export const WithoutSubtitle = { args: { subtitle: undefined } }
export const Narrow = {
    decorators: [
        Story => (
            <div style={{ width: 280 }}>
                <Story />
            </div>
        ),
    ],
}
