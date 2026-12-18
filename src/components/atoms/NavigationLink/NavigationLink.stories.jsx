import NavigationLink from './NavigationLink.jsx'

const meta = {
    title: 'Atoms/NavigationLink',
    component: NavigationLink,
    tags: ['autodocs'],
    args: { children: 'Forgot your password?', href: '#' },
}

export default meta

export const Default = {}
export const External = { args: { children: 'Documentation', href: 'https://example.com', target: '_blank' } }
export const InSentence = {
    render: () => (
        <p style={{ fontSize: 13 }}>
            New here? <NavigationLink href='#'>Create an account</NavigationLink>
        </p>
    ),
}
