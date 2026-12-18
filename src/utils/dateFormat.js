import i18n from '../i18n/index.js'

function locale() {
    return i18n.language === 'es' ? 'es' : 'en-GB'
}

function format(date, options) {
    return new Intl.DateTimeFormat(locale(), options).format(date)
}

function parseDateOnly(date) {
    const match = typeof date === 'string' && date.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (!match) {
        return undefined
    }
    const [year, month, day] = match.slice(1).map(Number)
    if (month < 1 || month > 12 || day < 1 || day > 31) {
        return null
    }
    return new Date(Date.UTC(year, month - 1, day))
}

function parseDate(date) {
    const parsed = new Date(date)
    return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatDate(date, type = 'reduce') {
    const dateOnly = parseDateOnly(date)
    const parsed = dateOnly === undefined ? parseDate(date) : dateOnly
    if (!parsed) {
        return null
    }
    return format(parsed, {
        day: 'numeric',
        month: 'short',
        year: type === 'complete' ? 'numeric' : undefined,
        timeZone: dateOnly ? 'UTC' : undefined,
    })
}

export function formatDateTime(date) {
    const parsed = date ? parseDate(date) : null
    if (!parsed) {
        return null
    }
    return format(parsed, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}
