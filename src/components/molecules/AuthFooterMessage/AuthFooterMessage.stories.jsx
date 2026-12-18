import AuthFooterMessage from './AuthFooterMessage.jsx'

const meta = {
    title: 'Molecules/AuthFooterMessage',
    component: AuthFooterMessage,
    tags: ['autodocs'],
    args: { prompt: 'New here?', linkLabel: 'Create an account', href: '/register' },
    decorators: [
        Story => (
            <div style={{ width: 360 }}>
                <Story />
            </div>
        ),
    ],
}

export default meta

export const Login = {}
export const Registration = { args: { prompt: 'Already have an account?', linkLabel: 'Sign in', href: '/login' } }
