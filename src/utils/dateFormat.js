const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function parseDate(date) {
    const parsed = new Date(date)
    return Number.isNaN(parsed.getTime()) ? null : parsed
}

function twoDigits(number) {
    return String(number).padStart(2, '0')
}

/*
 * Formats a date as "5 Mar" or, with type "complete", as "5 Mar 2026". Plain
 * dates such as "2026-03-05" are read as written instead of going through
 * Date, which would treat them as UTC midnight and could show the day before
 * in time zones behind UTC.
 */
export function formatDate(date, type = 'reduce') {
    const dateOnlyMatch = typeof date === 'string' && date.match(/^(\d{4})-(\d{2})-(\d{2})$/)

    if (dateOnlyMatch) {
        const [, year, month, day] = dateOnlyMatch
        const monthName = MONTHS[Number(month) - 1]
        const dayNumber = Number(day)

        if (!monthName || dayNumber < 1 || dayNumber > 31) {
            return null
        }
        return type === 'complete' ? `${dayNumber} ${monthName} ${year}` : `${dayNumber} ${monthName}`
    }

    const parsed = parseDate(date)
    if (!parsed) {
        return null
    }
    const dayAndMonth = `${parsed.getDate()} ${MONTHS[parsed.getMonth()]}`
    return type === 'complete' ? `${dayAndMonth} ${parsed.getFullYear()}` : dayAndMonth
}

export function formatDateTime(date) {
    const parsed = date ? parseDate(date) : null
    if (!parsed) {
        return null
    }
    const time = `${twoDigits(parsed.getHours())}:${twoDigits(parsed.getMinutes())}`
    return `${parsed.getDate()} ${MONTHS[parsed.getMonth()]} ${parsed.getFullYear()}, ${time}`
}
