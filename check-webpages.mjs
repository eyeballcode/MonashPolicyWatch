import fs from 'fs/promises'
import path from 'path'
import MonashWebpage from './lib/MonashWebpage.mjs'

const webpages = {
    'SpecCircs': 'https://www.monash.edu/students/admin/fees/refunds-remission-credit/special-circumstances/',
    'SpecCircs-SuppDocs': 'https://www.monash.edu/students/admin/fees/refunds-remission-credit/special-circumstances/documents',
    'SpecCircs-RoDReview': 'https://www.monash.edu/students/admin/fees/contacts/complaints-reviews/application',
    'SpecCircs-RoDReviewForm': 'https://www.monash.edu/students/admin/fees/contacts/complaints-reviews',
    'SpecCircs-RoDReviewFormJS': 'https://monashuniversity-etush.formstack.com/forms/js.php/rod_review_application',
    'SpecCon': 'https://www.monash.edu/students/admin/assessments/extensions-special-consideration',
    'SpecCon-SuppDocs': 'https://www.monash.edu/students/admin/assessments/extensions-special-consideration/documents',
    'DeferExam': 'https://www.monash.edu/students/admin/assessments/extensions-special-consideration/defer',
    'FinalAssessment-Dates': 'https://www.monash.edu/students/admin/assessments/dates-timetables/finals',
    'FinalAssessment-Times': 'https://www.monash.edu/students/admin/assessments/dates-timetables/start-times',
    'FinalAssessment-eExamRules': 'https://www.monash.edu/students/admin/assessments/exams/rules',
    'FinalAssessment-eExamInfo-Oncampus-Australia': 'https://www.monash.edu/students/admin/assessments/exams/on-campus',
    'FinalAssessment-eExamInfo-OffCampus': 'https://www.monash.edu/students/admin/assessments/exams/off-campus',
    'FinalAssessment-eExamInfo-Help': 'https://www.monash.edu/students/admin/assessments/exams/help',
    'FinalAssessment-eExamInfo-SafeExam': 'https://www.monash.edu/students/admin/assessments/exams/browser',
    'FinalAssessment-SpecialArrangements': 'https://www.monash.edu/students/admin/assessments/exams/special-arrangements',
    'FinalAssessment-AAA': 'https://www.monash.edu/students/admin/assessments/alternative',
    'Intermission': 'https://www.monash.edu/students/admin/enrolments/change/intermission',
    'CompassionateCompellingDocs': 'https://www.monash.edu/students/admin/enrolments/change/documents',
    'CounsellingAppointments': 'https://www.monash.edu/students/support/health/counselling/appointments',
    'MedicalAppointments': 'https://www.monash.edu/students/support/health/medical/appointments',
    'EmergencyMedicalContacts': 'https://www.monash.edu/students/support/health/medical/emergency-contacts',
    'EmergencyCounsellingContacts': 'https://www.monash.edu/students/support/health/mental-health/resources/after-hours-contacts',
    'DSS-Accomodations': 'https://www.monash.edu/students/support/disability/services',
    'SuppAssessments': 'https://www.monash.edu/students/admin/assessments/supplementary',
    'AssessmentFeedback': 'https://www.monash.edu/students/admin/assessments/results/feedback',
    'AssessmentFeedback-MADA': 'https://www.monash.edu/mada/current-students/academic-support/assessment-feedback',
    'AssessmentFeedback-BusEco': 'https://www.monash.edu/business/current-students/assessments-exams-and-results/assessment-feedback',
    'AssessmentFeedback-Eng': 'https://www.monash.edu/engineering/current-students/enrolment-and-re-enrolment/course-information/assessment-and-scheduled-final-assessment/final-assessment-performance-and-feedback',
    'AssessmentFeedback-FIT': 'https://www.monash.edu/it/current-students/resources/assessment-feedback',
    'AssessmentFeedback-Law': 'https://www.monash.edu/law/current-students/assessments/exam-feedback-procedure',
    'Enrolment-ReenrolDates': 'https://www.monash.edu/students/admin/enrolments/re-enrol/coursework',
    'Enrolment-FailedUnits': 'https://www.monash.edu/students/admin/enrolments/change/failed-withheld-invalid-units',
    'Reenrolment-MADA': 'https://www.monash.edu/mada/current-students/planning-your-course/re-enrolment',
    'Reenrolment-Arts': 'https://www.monash.edu/arts/current-students/re-enrolment-information',
    'Reenrolment-BusEco': 'https://www.monash.edu/business/current-students/course-advice-and-planning',
    'Reenrolment-Edu': 'https://www.monash.edu/education/students/courses/units',
    'Reenrolment-Eng': 'https://www.monash.edu/engineering/current-students/enrolment-and-re-enrolment/how-to-enrol-and-re-enrol/re-enrolment-information-for-current-students',
    'Reenrolment-FIT': 'https://www.monash.edu/it/current-students/courses/re-enrolment',
    'Reenrolment-FIT-Changes': 'https://www.monash.edu/it/current-students/courses/re-enrolment/undergraduate',
    'Reenrolment-Law': 'https://www.monash.edu/law/current-students/resources/enrolments/re-enrolment-ug-pg',
    'Reenrolment-MNHS': 'https://www.monash.edu/medicine/study/student-services/enrolments/reenrolments',
    'Reenrolment-Pharma': 'https://www.monash.edu/pharm/students/admin/reenrolment',
    'Reenrolment-Sci': 'https://www.monash.edu/science/current-students/manage-your-science-studies',

    'AcBoard-Committees': 'https://www.monash.edu/about/governance/academicboard/accordion-content/standing-committees',

    'Parking-FAQs': 'https://www.monash.edu/about/our-locations/transport-parking/parking/infringements/parking-infringement-faqs',
    'Parking-Rules': 'https://www.monash.edu/about/our-locations/transport-parking/parking/parking-rules',
    'Parking-StaffStudents': 'https://www.monash.edu/about/our-locations/transport-parking/parking/staff-and-students',

    'Transport-ShuttleBus': 'https://www.monash.edu/about/our-locations/transport-parking/shuttle-bus',

    'SafetySecurity-bSafe': 'https://www.monash.edu/about/safety-security/bsafe-app',
    'SafetySecurity-Care': 'https://www.monash.edu/about/safety-security/care-service',
    'SafetySecurity-SCU': 'https://www.monash.edu/about/safety-security/safer-community-unit'
}

const getWebpagePath = id => path.join(import.meta.dirname, 'webpages', `${id}.html`)

const readWebpage = async id => {
    try {
        return await fs.readFile(getWebpagePath(id))
    } catch (e) { return null }
}

const writeWebpage = async (id, data) => {
    try {
        return await fs.writeFile(getWebpagePath(id), data)
    } catch (e) { return null }
}

const sleep = time => new Promise(r => setTimeout(r, time))

export const getWebpageChanges = async () => (await Promise.all(Object.keys(webpages).map(async (webpageID, i) => {
    await sleep(i * 500)
    const currentData = await readWebpage(webpageID)
    const latestData = await (await fetch(`${webpages[webpageID]}`)).text()

    if (!currentData) {
        await writeWebpage(webpageID, latestData)
        return null
    }

    const currentWebpage = new MonashWebpage({ data: currentData })
    const newWebpage = new MonashWebpage({ data: latestData })

    if (currentWebpage.isEqual(newWebpage)) return null

    const patch = currentWebpage.diff(newWebpage)
    await writeWebpage(webpageID, latestData)

    return patch
}))).filter(Boolean).join('\n\n')
