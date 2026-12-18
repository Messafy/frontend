import { useRef } from 'react'
import { getActiveFormats } from './formatting/activeFormats.js'

function sameFormats(first, second) {
    return first.size === second.size && [...first].every(format => second.has(format))
}

/*
 * Returns a function to call each time the text or the cursor changes. It
 * works out the formats under the cursor and tells the parent only when they
 * differ from last time, so moving the cursor through plain text does not
 * re-render the toolbar on every key press.
 */
export function useActiveFormatsReporter(onActiveFormatsChange) {
    const lastFormatsRef = useRef(new Set())

    return function reportFormats(state) {
        const formats = getActiveFormats(state)
        if (!sameFormats(formats, lastFormatsRef.current)) {
            lastFormatsRef.current = formats
            onActiveFormatsChange?.([...formats])
        }
    }
}
