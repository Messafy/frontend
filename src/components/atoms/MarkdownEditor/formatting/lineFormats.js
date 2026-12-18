import { FORMAT_EVENT, selectedLines, splitIndent } from './editorHelpers.js'

/*
 * Line formats are decided by how a line starts: "# " makes a heading, "- " a
 * bullet, "> " a quote, and so on. Each format knows the prefix it writes and
 * how to recognise a line that already has it. Numbered lists need the line's
 * position in the selection to write 1., 2., 3.
 */
const LINE_FORMATS = {
    paragraph: { prefix: () => '', test: line => !BLOCK_PREFIX.test(line) },
    heading1: { prefix: () => '# ', test: line => /^# /.test(line) },
    heading2: { prefix: () => '## ', test: line => /^## /.test(line) },
    heading3: { prefix: () => '### ', test: line => /^### /.test(line) },
    bullet: { prefix: () => '- ', test: line => /^[-*+] (?!\[[ xX]\] )/.test(line) },
    ordered: { prefix: index => `${index + 1}. `, test: line => /^\d+[.)] /.test(line) },
    task: { prefix: () => '- [ ] ', test: line => /^[-*+] \[[ xX]\] /.test(line) },
    quote: { prefix: () => '> ', test: line => /^> ?/.test(line) },
}

/*
 * Matches any prefix from the list above, so whatever format a line had can be
 * removed before the new one is written.
 */
const BLOCK_PREFIX = /^(#{1,6} |> ?|[-*+] \[[ xX]\] |[-*+] |\d+[.)] )/

export function isLineFormat(format) {
    return format in LINE_FORMATS
}

export function lineHasFormat(format, lineBody) {
    return LINE_FORMATS[format].test(lineBody)
}

/*
 * Applies a format to every selected line, replacing whatever prefix each line
 * had and keeping its indentation. When all the lines already have the chosen
 * format, the prefix is removed instead, so pressing the same button twice
 * undoes it. "Paragraph" always just clears the prefix.
 */
export function setLineFormat(view, format) {
    const lines = selectedLines(view.state)
    const shouldRemove =
        format !== 'paragraph' && lines.every(line => lineHasFormat(format, splitIndent(line.text).body))

    const changes = lines.map((line, index) => {
        const { indent, body } = splitIndent(line.text)
        const currentPrefix = body.match(BLOCK_PREFIX)?.[0] ?? ''
        const prefixStart = line.from + indent.length
        return {
            from: prefixStart,
            to: prefixStart + currentPrefix.length,
            insert: shouldRemove ? '' : LINE_FORMATS[format].prefix(index),
        }
    })

    view.dispatch({ changes, userEvent: FORMAT_EVENT })
    return true
}
