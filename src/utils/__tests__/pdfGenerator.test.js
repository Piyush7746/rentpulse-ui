import { describe, it, expect } from 'vitest'
import {
    splitName,
    parsePhone,
    formatDateParts,
    formatAmount,
    getBcFieldMapping
} from '../pdfGenerator'

describe('pdfGenerator - BC Provincial Mapping (#RTB-1)', () => {
    describe('splitName', () => {
        it('splits individual full names into first/middle and last name', () => {
            expect(splitName('Lawrence Edward Foley')).toEqual({
                first: 'Lawrence Edward',
                last: 'Foley'
            })
            expect(splitName('John Doe')).toEqual({
                first: 'John',
                last: 'Doe'
            })
        })

        it('handles single word names', () => {
            expect(splitName('Madonna')).toEqual({
                first: '',
                last: 'Madonna'
            })
        })

        it('places corporate/business names entirely in last name', () => {
            expect(splitName('Acme Holdings Inc.')).toEqual({
                first: '',
                last: 'Acme Holdings Inc.'
            })
            expect(splitName('Pacific Properties Ltd')).toEqual({
                first: '',
                last: 'Pacific Properties Ltd'
            })
            expect(splitName('Custom Landlord LLC', true)).toEqual({
                first: '',
                last: 'Custom Landlord LLC'
            })
        })
    })

    describe('parsePhone', () => {
        it('extracts area code and rest for 10-digit North American numbers', () => {
            expect(parsePhone('604-555-0192')).toEqual({
                area: '604',
                rest: '555-0192'
            })
            expect(parsePhone('(604) 555-0192')).toEqual({
                area: '604',
                rest: '555-0192'
            })
            expect(parsePhone('+1 604 555 0192')).toEqual({
                area: '604',
                rest: '555-0192'
            })
            expect(parsePhone('6045550192')).toEqual({
                area: '604',
                rest: '555-0192'
            })
        })

        it('handles 7-digit local numbers', () => {
            expect(parsePhone('555-0192')).toEqual({
                area: '',
                rest: '555-0192'
            })
        })
    })

    describe('getBcFieldMapping', () => {
        const sampleData = {
            landlord: {
                name: 'Jane Doe',
                phone: '604-555-7890',
                email: 'jane@example.com',
                address_line1: '800 West Georgia St',
                address_line2: 'Suite 100',
                city: 'Vancouver',
                province: 'BC',
                postal_code: 'V6C 3L2'
            },
            tenant: {
                name: 'Lawrence Edward Foley',
                phone: '604-555-0192',
                email: 'lawrence.foley@example.com',
                emergency_contact: 'Brooklyn Foley',
                emergency_phone: '604-555-9999'
            },
            property: {
                title: 'Downtown Condo',
                street_address: '1050 Burrard Street',
                city: 'Vancouver',
                province: 'BC',
                postal_code: 'V6Z 2S3',
                unit_number: '402',
                amenities: ['dishwasher', 'washer'],
                utilities_included: ['water', 'gas']
            },
            lease: {
                monthly_rent: 2400,
                security_deposit: 1200,
                start_date: '2026-11-01',
                end_date: '2027-10-31',
                rent_due_day: '1st',
                parking_included: true,
                parking_spaces: 1
            }
        }

        it('correctly maps all Page 1 landlord, tenant, and property fields', () => {
            const { textFields, checkBoxes } = getBcFieldMapping(sampleData)

            // Landlord Section
            expect(textFields['last name']).toBe('Doe')
            expect(textFields['first and middle names']).toBe('Jane')

            // Tenant Section
            expect(textFields['last name_3']).toBe('Foley')
            expect(textFields['first and middle names_3']).toBe('Lawrence Edward')
            expect(textFields['undefined']).toBe('604')
            expect(textFields['undefined_2']).toBe('555-0192')
            expect(textFields['TT email 1']).toBe('lawrence.foley@example.com')
            expect(textFields['optional other phone number']).toBe('604')
            expect(textFields['undefined_3']).toBe('555-9999')

            // Rental Unit Address
            expect(textFields['unit #']).toBe('402')
            expect(textFields['street number and street name1']).toBe('1050 Burrard Street')
            expect(textFields['City1']).toBe('Vancouver')
            expect(textFields['Province1']).toBe('BC')
            expect(textFields['Postalcode1']).toBe('V6Z 2S3')

            // Landlord Service Address & Checkbox
            expect(checkBoxes['ADDRESS FOR SERVICE of the']).toBe(true)
            expect(textFields['unitsite']).toBe('Suite 100')
            expect(textFields['street number and street name_2']).toBe('800 West Georgia St')
            expect(textFields['city2']).toBe('Vancouver')
            expect(textFields['province2']).toBe('BC')
            expect(textFields['postal code2']).toBe('V6C 3L2')
            expect(textFields['daytime phone number']).toBe('604')
            expect(textFields['undefined_4']).toBe('555-7890')
            expect(textFields['LL email 1']).toBe('jane@example.com')
        })

        it('correctly maps Page 2 term dates, fixed-term checkboxes, rent, and inclusions', () => {
            const { textFields, checkBoxes } = getBcFieldMapping(sampleData)

            // Term dates
            expect(textFields['This tenancy created by this agreement starts on']).toBe('01')
            expect(textFields['month1']).toBe('November')
            expect(textFields['year1']).toBe('2026')

            expect(textFields['This tenancy created by this agreement ends on']).toBe('31')
            expect(textFields['month2']).toBe('October')
            expect(textFields['year2']).toBe('2027')

            // Checkbox C (fixed term) and D (continues month-to-month)
            expect(checkBoxes['C and is for a fixed term ending on']).toBe(true)
            expect(checkBoxes['D At the end of this time the tenancy will continue on a monthtomonth basis or another fixed length of']).toBe(true)
            expect(checkBoxes['A and continues on a monthtomonth basis until ended in accordance with the Act']).toBe(false)

            // Rent
            expect(textFields['The tenant will pay the rent of']).toBe('2400.00')
            expect(checkBoxes['month to the landlord on']).toBe(true)
            expect(textFields['the first day of the rental period which falls on the due date eg 1st 2nd 3rd  31st']).toBe('1st')
            expect(checkBoxes['month subject to rent increases given in accordance with the RTA']).toBe(true)

            // Intelligent defaults for inclusions
            expect(checkBoxes['water']).toBe(true)
            expect(checkBoxes['Sewage disposal']).toBe(true)
            expect(checkBoxes['Garbage collection']).toBe(true)
            expect(checkBoxes['Recycling Services']).toBe(true)
            expect(checkBoxes['Refrigerator']).toBe(true)
            expect(checkBoxes['Stove and oven']).toBe(true)
            expect(checkBoxes['Window coverings']).toBe(true)

            // Property-detected inclusions
            expect(checkBoxes['natural gas']).toBe(true)
            expect(checkBoxes['Dishwasher']).toBe(true)
            expect(checkBoxes['Free laundry']).toBe(true)
            expect(checkBoxes['Parking']).toBe(true)
            expect(textFields['Parking for']).toBe('1')
        })

        it('correctly maps Page 3 security deposit and pet deposit default', () => {
            const { textFields, checkBoxes } = getBcFieldMapping(sampleData)

            expect(textFields['4 SECURITY DEPOSIT AND PET DAMAGE DEPOSIT']).toBe('1200.00')
            expect(textFields['The tenant is required to pay a security deposit of']).toBe('01')
            expect(textFields['month3']).toBe('November')
            expect(textFields['year3']).toBe('2026')
            expect(checkBoxes['not applicable']).toBe(true)
        })

        it('correctly maps Page 6 signatures and addendum', () => {
            const { textFields, checkBoxes } = getBcFieldMapping(sampleData)

            expect(checkBoxes['is not']).toBe(true)
            expect(textFields['last name_5']).toBe('Doe')
            expect(textFields['Landlords first and middle name']).toBe('Jane')
            expect(textFields['last name_7']).toBe('Foley')
            expect(textFields['last name first and middle names Signature Date TENANTSRow1']).toBe('Lawrence Edward')
        })

        it('handles month-to-month leases without end date', () => {
            const mtmData = {
                ...sampleData,
                lease: {
                    ...sampleData.lease,
                    end_date: null
                }
            }
            const { checkBoxes } = getBcFieldMapping(mtmData)
            expect(checkBoxes['A and continues on a monthtomonth basis until ended in accordance with the Act']).toBe(true)
            expect(checkBoxes['C and is for a fixed term ending on']).toBe(false)
        })
    })
})
