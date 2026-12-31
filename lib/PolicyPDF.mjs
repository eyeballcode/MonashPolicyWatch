import { PDFParse } from "pdf-parse"
import { createHash } from 'crypto'
import { createPatch } from "diff"

export class PolicyPDF {

    #data
    #text
    #procedureName

    constructor(data, procedureName) {
        this.#data = data
        this.#procedureName = procedureName
    }

    async getText() {
        if (this.#text) return this.#text
        const parser = new PDFParse({ data: this.#data })
        const text = await parser.getText()

        const rawText = text.pages.map((page, i) => {
            const withoutPageNumber = page.text.replace(/[ \w]+ Procedure \| \d+/, '')
            if (i === 0) {
                return withoutPageNumber.replace(new RegExp(this.#procedureName.toUpperCase().replace(' PROCEDURE', '[ \\n]PROCEDURE')), '')
            } else {
                return withoutPageNumber
            }
        }).join('\n').replace(/\n+/g, '\n').trim()

        const parts = rawText.match(/^((?:.|\n)+)\nDEFINITIONS\n((?:.|\n)+)\nGOVERNANCE((?:.|\n)+)$/i)
        let [ _, body, definitions, governance ] = parts

        for (let i = 0; i < 5; i++) {
            body = body.replaceAll(/^(\d+(?:\.?\d*)*\.?|[●\-]) +(.+\.)\n *([A-z].{30,}[^\.])\n^(\d+(?:\.?\d*)*\.?)/gm, '$1 $2\n\n$3\n$4')
                       .replaceAll(/^(\d+(?:\.?\d*)*\.?|[●\-]) +(.+[^.\n])\n([\(A-z].+)/gm, '$1 $2 $3')
                       .replaceAll(/^(\d+(?:\.?\d*)*\.?|[●\-]) +(.+\.)\n *([A-z].{30,}[^\.])\n^(\d+(?:\.?\d*)*\.?)/gm, '$1 $2\n\n$3\n$4')
                       .replaceAll(/^(\d+(?:\.?\d*)*\.?|[●\-]) +(.+\.)\n([A-z].{30,})/gm, '$1 $2 $3')
                       .replaceAll(/^(\d+(?:\.?\d*)*\.?|[●\-]) +(.+\.)\n *([A-z].{30,}[^\.])\n^(\d+(?:\.?\d*)*\.?)/gm, '$1 $2\n\n$3\n$4')
                       .replaceAll(/^(\d+(?:\.?\d*)*\.?|[●\-]) +(.+[^.\n])\n(\d+ [A-z].+)/gm, '$1 $2 $3')
                       .replaceAll(/(\b)(\w+)\- (\w+)(\b)/gm, '$1$2-$3$4')
                       .replaceAll(/  +/gm, ' ')
                       .replaceAll(/ \t/gm, ' ')
        }

        for (let i = 0; i < 5; i++) {
            definitions = definitions.replaceAll(/^([●\-A-z].+[^.])\n([\(A-z].+)/gm, '$1 $2')
                                     .replaceAll(/ \t/gm, ' ')
        }

        this.#text = `${body}\nDEFINITIONS\n${definitions}\nGOVERNANCE\n${governance}`

        return this.#text
    }

    getHash() {
        return createHash('sha256').update(this.#data).digest('hex')
    }

    async isEqual(otherPDF) {
        return (otherPDF.getHash() === this.getHash()) || (await this.getText() === await otherPDF.getText())
    }

    async getVersionName() {
        return (await this.getText())
            .split('\n')
            .slice(-10)
            .find(line => line.startsWith('Version'))
            .match(/Version\s+(\d+\.\d+)/)[1]
    }

    async getProcedureName() {
        return this.#procedureName
    }

    async diff(otherPDF) {
        const currentText = await this.getText()
        const otherText = await otherPDF.getText()
        return createPatch(
            await this.getProcedureName(), currentText, otherText,
            'v' + await this.getVersionName(),
            'v' + await otherPDF.getVersionName(),
            {
                ignoreWhitespace: true
            }
        ).replaceAll(/^(@.+@)$/gm, '\n$1')
    }

}