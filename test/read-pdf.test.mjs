import { PDFParse } from "pdf-parse"
import fs from 'fs/promises'
import path from 'path'
import { expect } from 'chai'
import { PolicyPDF } from "../lib/PolicyPDF.mjs"

const procedureName = 'Special Consideration Procedure'

describe("The PDF parsing library", () => {
    it("Reads the text from the pdf file", async () => {
        const data = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const parser = new PDFParse({ data })
        const text = await parser.getText()

        expect(text.pages[0].text).to.include(`SPECIAL CONSIDERATION PROCEDURE
SCOPE
This procedure applies to all Monash University staff, students and assessment in coursework units.
For assessment of the research component (e.g. thesis) of a graduate research degree, refer to the Graduate Research Thesis Examination
Procedures.`, 'Text did not include the spec con procedure text')
    })
})

describe("PolicyPDF.mjs", () => {
    it("Merges all pages into one string", async () => {
        const data = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const text = await new PolicyPDF(data, procedureName).getText()

        expect(text).to.include(`SPECIAL CONSIDERATION PROCEDURE
SCOPE
This procedure applies to all Monash University staff, students and assessment in coursework units.
`, 'Text did not include the spec con procedure text')

        expect(text).to.include(`Applying for special consideration
2.11. Eligible students must submit an application and supporting documentation via the special consideration application form as soon as possible, but no later than 11.55pm (time zone of the unit location) on the due date of the affected assessment task.
`, 'Text did not include the spec con procedure text')
    })

    it("Removes page numbers from the text", async () => {
        const data = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const text = await new PolicyPDF(data, procedureName).getText()

        expect(text).not.to.include('Special Consideration Procedure | 6')
        expect(text).not.to.include('Special Consideration Procedure | 10')
    })

    it("Generates a SHA256 hash for files", async () => {
        const data = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const hash = new PolicyPDF(data, procedureName).getHash()

        expect(hash).equal('1abdd28ff7cb7aae63715e455d6d80118ad2cfac26f51ae549209e31dcb7f76a')
    })

    it("Should match a copy of itself", async () => {
        const data1 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const data2 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))

        expect(await new PolicyPDF(data1, procedureName).isEqual(new PolicyPDF(data2, procedureName))).to.be.true
    })

    it("Should match a copy of itself with slightly different metadata", async () => {
        const data1 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const data2 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon-8.3-diff.pdf'))

        expect(await new PolicyPDF(data1, procedureName).isEqual(new PolicyPDF(data2, procedureName))).to.be.true
    })

    it("Should not match a different file version", async () => {
        const data1 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const data2 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon-8.1.pdf'))

        expect(await new PolicyPDF(data1, procedureName).isEqual(new PolicyPDF(data2, procedureName))).to.be.false
    })

    it("Gets the version name from a policy file", async () => {
        const sc83 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const sc81 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon-8.1.pdf'))

        expect(await new PolicyPDF(sc81, procedureName).getVersionName()).to.equal('8.1')
        expect(await new PolicyPDF(sc83, procedureName).getVersionName()).to.equal('8.3')
    })

    it("Gets the policy name from a policy file", async () => {
        const sc83 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const sc81 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon-8.1.pdf'))

        expect(await new PolicyPDF(sc81, procedureName).getProcedureName()).to.equal('Special Consideration Procedure')
        expect(await new PolicyPDF(sc83, procedureName).getProcedureName()).to.equal('Special Consideration Procedure')
    })

    it("Create a diff between 2 files", async () => {
        const sc83 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon.pdf'))
        const sc81 = await fs.readFile(path.join(import.meta.dirname, 'res', 'SpecCon-8.1.pdf'))

        const diff = await new PolicyPDF(sc81, procedureName).diff(new PolicyPDF(sc83, procedureName))
        expect(diff).to.include('-pharmacist or psychologist). This includes video consultations')
        expect(diff).to.include('+pharmacist or psychologist). This includes video/phone')
    })

    it("Recombines sentences broken across lines", async () => {
        const fees32 = await fs.readFile(path.join(import.meta.dirname, 'res', 'StudentFees-3.2.pdf'))
        const text = await new PolicyPDF(fees32, procedureName).getText()

        expect(text).to.include('1.6. Monash will only issue the Confirmation of Enrolment (CoE) once payment is received, which may delay the student visa application and approval process.')
    })

    it("Does not flag changes in line breacks", async () => {
        const fees32 = await fs.readFile(path.join(import.meta.dirname, 'res', 'StudentFees-3.2.pdf'))
        const fees40 = await fs.readFile(path.join(import.meta.dirname, 'res', 'StudentFees-4.0.pdf'))

        const diff = await new PolicyPDF(fees40, procedureName).diff(new PolicyPDF(fees32, procedureName))
        expect(diff).not.to.match(/^[+-]1\.6\. Monash will only issue the Confirmation of Enrolment \(CoE\) once payment is received/)
    })
})