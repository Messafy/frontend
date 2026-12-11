export const FORMAT_SHORTCUTS = {
    bold: { key: 'b' },
    italic: { key: 'i' },
    underline: { key: 'u' },
    code: { key: 'e' },
    strike: { key: 'x', shift: true },
}

export const SAVE_SHORTCUT = { key: 's' }

function isApplePlatform() {
    if (typeof navigator === 'undefined') {
        return false
    }
    const platform = navigator.userAgentData?.platform ?? navigator.platform ?? ''
    return /mac|iphone|ipad|ipod/i.test(platform)
}

const IS_APPLE = isApplePlatform()

export const MODIFIER_LABEL = IS_APPLE ? '⌘' : 'Ctrl+'

export function formatShortcut({ key, shift = false }) {
    const shiftLabel = shift ? (IS_APPLE ? '⇧' : 'Shift+') : ''
    return `${MODIFIER_LABEL}${shiftLabel}${key.toUpperCase()}`
}

export function getAriaKeyShortcuts({ key, shift = false }) {
    const combo = `${shift ? 'Shift+' : ''}${key.toUpperCase()}`
    return `Control+${combo} Meta+${combo}`
}

export function getShortcutKey(event) {
    const hasModifier = IS_APPLE ? event.metaKey : event.ctrlKey
    if (!hasModifier || event.altKey || event.shiftKey) {
        return null
    }
    return event.key.toLowerCase()
}
