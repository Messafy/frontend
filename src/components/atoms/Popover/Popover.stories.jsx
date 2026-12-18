import Popover from './Popover.jsx'

function Anchor({ children, align = 'flex-start', paddingTop = 0 }) {
    return (
        <div style={{ height: 220, paddingTop, display: 'flex', justifyContent: align }}>
            <div style={{ position: 'relative', display: 'inline-flex' }}>
                <button
                    type='button'
                    style={{
                        height: 28,
                        padding: '0 10px',
                        borderRadius: 6,
                        border: '1px solid #23252a',
                        background: 'rgba(255,255,255,0.05)',
                        color: '#d0d6e0',
                    }}
                >
                    Trigger
                </button>
                {children}
            </div>
        </div>
    )
}

const content = (
    <div style={{ width: 240, padding: 16, color: '#d0d6e0', fontSize: 13 }}>
        Any content can live inside a popover.
    </div>
)

const meta = {
    title: 'Atoms/Popover',
    component: Popover,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
    args: { onClose: () => {}, 'aria-label': 'Example popover', children: content },
}

export default meta

export const Bottom = {
    render: args => (
        <Anchor>
            <Popover {...args} />
        </Anchor>
    ),
}
export const Top = {
    args: { placement: 'top' },
    render: args => (
        <Anchor paddingTop={160}>
            <Popover {...args} />
        </Anchor>
    ),
}
export const AlignEnd = {
    args: { align: 'end' },
    render: args => (
        <Anchor align='flex-end'>
            <Popover {...args} />
        </Anchor>
    ),
}
export const WithoutArrow = {
    args: { arrow: false },
    render: args => (
        <Anchor>
            <Popover {...args} />
        </Anchor>
    ),
}
export const MobileSheet = {
    args: { sheetOnMobile: true },
    globals: { viewport: { value: 'mobile1', isRotated: false } },
    render: args => (
        <Anchor>
            <Popover {...args} />
        </Anchor>
    ),
}
