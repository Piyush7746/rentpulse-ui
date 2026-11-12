import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'

/**
 * Safely parse date string into Date object without timezone shift issues
 */
export const parseDateSafe = (dateStr) => {
    if (!dateStr) return null
    if (dateStr instanceof Date) return isNaN(dateStr.getTime()) ? null : dateStr
    const str = String(dateStr).trim()
    const match = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
    if (match) {
        return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    }
    const d = new Date(str)
    return isNaN(d.getTime()) ? null : d
}

/**
 * Formats a date into day, month (name and number), and year parts
 */
export const formatDateParts = (dateInput) => {
    const d = parseDateSafe(dateInput)
    if (!d) return { day: '', monthLong: '', monthShort: '', monthNum: '', year: '', iso: '' }
    const day = String(d.getDate()).padStart(2, '0')
    const monthLong = d.toLocaleDateString('en-US', { month: 'long' })
    const monthShort = d.toLocaleDateString('en-US', { month: 'short' })
    const monthNum = String(d.getMonth() + 1).padStart(2, '0')
    const year = String(d.getFullYear())
    const iso = `${year}-${monthNum}-${day}`
    return { day, monthLong, monthShort, monthNum, year, iso }
}

/**
 * Parses a phone number into 3-digit area code and 7-digit local number
 */
export const parsePhone = (rawPhone) => {
    if (!rawPhone) return { area: '', rest: '' }
    const digits = String(rawPhone).replace(/\D/g, '')
    const norm = (digits.length === 11 && digits.startsWith('1')) ? digits.slice(1) : digits
    if (norm.length >= 10) {
        return {
            area: norm.slice(0, 3),
            rest: `${norm.slice(3, 6)}-${norm.slice(6, 10)}`
        }
    }
    if (norm.length === 7) {
        return {
            area: '',
            rest: `${norm.slice(0, 3)}-${norm.slice(3, 7)}`
        }
    }
    return { area: '', rest: String(rawPhone).trim() }
}

/**
 * Splits a full name into first/middle name(s) and last name.
 * If landlord is a company or has business suffix, keeps full legal business name in 'last'.
 */
export const splitName = (fullName, isBusiness = false) => {
    if (!fullName) return { first: '', last: '' }
    const trimmed = String(fullName).trim()
    if (isBusiness) {
        return { first: '', last: trimmed }
    }
    const businessKeywords = /\b(inc|corp|corporation|ltd|limited|llc|holdings|properties|investments|management|realty|group|partners)\b/i
    if (businessKeywords.test(trimmed)) {
        return { first: '', last: trimmed }
    }
    const parts = trimmed.split(/\s+/)
    if (parts.length === 1) return { first: '', last: parts[0] }
    return {
        first: parts.slice(0, -1).join(' '),
        last: parts[parts.length - 1]
    }
}

/**
 * Formats a monetary amount to 2 decimal places
 */
export const formatAmount = (val) => {
    if (val === undefined || val === null || val === '') return ''
    const num = Number(val)
    if (isNaN(num)) return String(val)
    return num.toFixed(2)
}

/**
 * Returns complete field-by-field mapping for British Columbia (#RTB-1) Residential Tenancy Agreement.
 */
export const getBcFieldMapping = (data = {}) => {
    const isLandlordBiz = Boolean(data.landlord?.is_business || data.landlord?.company_name)
    const landlordName = splitName(
        data.landlord?.company_name || data.landlord?.business_name || data.landlord?.name,
        isLandlordBiz
    )
    const tenantName = splitName(data.tenant?.name)

    const landlordPhone = parsePhone(data.landlord?.phone || data.landlord?.phone_number)
    const landlordOtherPhone = parsePhone(data.landlord?.emergency_phone || data.landlord?.other_phone)
    const tenantPhone = parsePhone(data.tenant?.phone || data.tenant?.phone_number)
    const tenantOtherPhone = parsePhone(data.tenant?.emergency_phone || data.tenant?.other_phone)

    const startDate = formatDateParts(data.lease?.start_date || new Date())
    const endDate = data.lease?.end_date ? formatDateParts(data.lease.end_date) : null
    const depositDate = data.lease?.deposit_date ? formatDateParts(data.lease.deposit_date) : startDate
    const signingDate = (data.lease?.signed_date || data.lease?.created_at)
        ? formatDateParts(data.lease.signed_date || data.lease.created_at)
        : formatDateParts(new Date())

    // Unit number: check all potential sources
    const unitNumber = data.unit?.unit_number ||
                       data.lease?.unit?.unit_number ||
                       data.lease?.unit_number ||
                       data.property?.unit_number ||
                       data.property?.apartment_number ||
                       data.property?.unit || ''

    const rentalStreet = data.property?.street_address || data.property?.address || ''
    const rentalCity = data.property?.city || 'Vancouver'
    const rentalProvince = data.property?.province || 'BC'
    const rentalPostal = data.property?.postal_code || ''

    // Landlord service address (falls back cleanly to property address if profile address is unpopulated)
    const serviceUnit = data.landlord?.address_line2 || data.landlord?.apartment_number || data.landlord?.unit || ''
    const serviceStreet = data.landlord?.address_line1 || data.landlord?.street_address || data.landlord?.address || rentalStreet
    const serviceCity = data.landlord?.city || rentalCity
    const serviceProvince = data.landlord?.province || rentalProvince || 'BC'
    const servicePostal = data.landlord?.postal_code || rentalPostal
    const serviceEmail = data.landlord?.email || ''

    // Fixed term vs month-to-month
    const isFixedTerm = Boolean(endDate && endDate.iso && endDate.iso !== startDate.iso)

    const rentAmount = data.lease?.monthly_rent ? formatAmount(data.lease.monthly_rent) : ''
    const rentDueDay = data.lease?.rent_due_day || '1st'
    const securityDeposit = (data.lease?.security_deposit !== undefined && data.lease?.security_deposit !== null && data.lease?.security_deposit !== '')
        ? formatAmount(data.lease.security_deposit)
        : (data.lease?.monthly_rent ? formatAmount(Number(data.lease.monthly_rent) / 2) : '')
    const petDeposit = data.lease?.pet_deposit ? formatAmount(data.lease.pet_deposit) : ''

    // Inclusions intelligence
    const utilities = Array.isArray(data.property?.utilities_included)
        ? data.property.utilities_included
        : (Array.isArray(data.property?.utilities) ? data.property.utilities : [])
    const amenities = Array.isArray(data.property?.amenities)
        ? data.property.amenities
        : []

    const utilStr = JSON.stringify(utilities).toLowerCase()
    const amenStr = JSON.stringify(amenities).toLowerCase()

    // Standard defaults for BC residential rentals
    const hasWater = true
    const hasSewage = true
    const hasGarbage = true
    const hasRecycling = true
    const hasCompost = true
    const hasFridge = true
    const hasStove = true
    const hasWindowCoverings = true

    // Intelligent overrides from property data
    const hasElec = utilStr.includes('elec') || utilStr.includes('hydro') || utilStr.includes('power')
    const hasHeat = utilStr.includes('heat')
    const hasGas = utilStr.includes('gas')
    const hasInternet = utilStr.includes('internet') || utilStr.includes('wifi')
    const hasCable = utilStr.includes('cable') || utilStr.includes('tv')
    const hasDishwasher = amenStr.includes('dishwasher')
    const hasLaundry = amenStr.includes('laundry') || amenStr.includes('washer') || amenStr.includes('in_unit_laundry')
    const hasStorage = amenStr.includes('storage') || amenStr.includes('locker')
    const hasGym = amenStr.includes('gym') || amenStr.includes('fitness') || amenStr.includes('pool')
    const hasFurniture = Boolean(data.property?.is_furnished || data.property?.furnished)
    const parkingSpaces = data.lease?.parking_spaces || data.property?.parking_spaces || (data.lease?.parking_included ? 1 : 0)
    const hasParking = parkingSpaces > 0 || Boolean(data.lease?.parking_included)

    const textFields = {
        // Page 1: Landlord (Section 1)
        'last name': landlordName.last,
        'first and middle names': landlordName.first,

        // Page 1: Tenant (Section 1)
        'last name_3': tenantName.last,
        'first and middle names_3': tenantName.first,
        'undefined': tenantPhone.area,
        'undefined_2': tenantPhone.rest,
        'TT email 1': data.tenant?.email || '',
        'optional other phone number': tenantOtherPhone.area,
        'undefined_3': tenantOtherPhone.rest,
        'TT email 2': data.tenant?.emergency_email || (data.tenant?.emergency_contact ? `Contact: ${data.tenant.emergency_contact}` : ''),

        // Page 1: Rental unit address
        'unit #': unitNumber,
        'street number and street name1': rentalStreet,
        'City1': rentalCity,
        'Province1': rentalProvince,
        'Postalcode1': rentalPostal,

        // Page 1: Landlord address for service
        'unitsite': serviceUnit,
        'street number and street name_2': serviceStreet,
        'city2': serviceCity,
        'province2': serviceProvince,
        'postal code2': servicePostal,
        'daytime phone number': landlordPhone.area,
        'undefined_4': landlordPhone.rest,
        'other phone number': landlordOtherPhone.area,
        'undefined_5': landlordOtherPhone.rest,
        'LL email 1': serviceEmail,

        // Page 2: Term (Section 2)
        'This tenancy created by this agreement starts on': startDate.day,
        'month1': startDate.monthLong,
        'year1': startDate.year,

        ...(isFixedTerm ? {
            'This tenancy created by this agreement ends on': endDate.day,
            'month2': endDate.monthLong,
            'year2': endDate.year
        } : {}),

        // Page 2: Rent (Section 3a)
        'The tenant will pay the rent of': rentAmount,
        'the first day of the rental period which falls on the due date eg 1st 2nd 3rd  31st': rentDueDay,

        ...(hasParking ? { 'Parking for': String(parkingSpaces) } : {}),
        'Additional information': 'Residential tenancy subject to standard Residential Tenancy Act (RTA) regulations.',

        // Page 3: Security & Pet deposit (Section 4)
        ...(securityDeposit ? {
            '4 SECURITY DEPOSIT AND PET DAMAGE DEPOSIT': securityDeposit,
            'The tenant is required to pay a security deposit of': depositDate.day,
            'month3': depositDate.monthLong,
            'year3': depositDate.year
        } : {}),

        ...(petDeposit ? {
            'undefined_8': petDeposit,
            'The tenant is required to pay a pet damage deposit of': depositDate.day,
            'month4': depositDate.monthLong,
            'year4': depositDate.year
        } : {}),

        // Page 6: Signatures & Addendum (Section 17)
        'last name_5': landlordName.last,
        'Landlords first and middle name': landlordName.first,
        'Date': signingDate.iso,
        'last name_7': tenantName.last,
        'last name first and middle names Signature Date TENANTSRow1': tenantName.first,
        'Date_3': signingDate.iso
    }

    const checkBoxes = {
        // Page 1: Address for service of the landlord
        'ADDRESS FOR SERVICE of the': true,
        'landlord': false,

        // Page 2: Term
        'A and continues on a monthtomonth basis until ended in accordance with the Act': !isFixedTerm,
        'C and is for a fixed term ending on': isFixedTerm,
        'D At the end of this time the tenancy will continue on a monthtomonth basis or another fixed length of': isFixedTerm,
        'E At the end of this time the tenancy is ended and the tenant must vacate the rental unit': false,

        // Page 2: Rent payment terms
        'day': false,
        'week': false,
        'month to the landlord on': true,
        'day_2': false,
        'week_2': false,
        'month subject to rent increases given in accordance with the RTA': true,

        // Page 2: b) Inclusions in rent
        'water': hasWater,
        'Sewage disposal': hasSewage,
        'Garbage collection': hasGarbage,
        'Recycling Services': hasRecycling,
        'Kitchen Scrap collection': hasCompost,
        'Refrigerator': hasFridge,
        'Stove and oven': hasStove,
        'Window coverings': hasWindowCoverings,
        'Electricity': hasElec,
        'Heat': hasHeat,
        'natural gas': hasGas,
        'Internet': hasInternet,
        'Cabblevision': hasCable,
        'Dishwasher': hasDishwasher,
        'Free laundry': hasLaundry,
        'Storage': hasStorage,
        'Recreational facilities': hasGym,
        'Furniture': hasFurniture,
        'Parking': hasParking,

        // Page 3: Pet damage deposit
        'not applicable': !petDeposit,

        // Page 6: Addendum
        'is not': true
    }

    return { textFields, checkBoxes }
}

/**
 * Generates a pre-filled Lease Agreement PDF bytes
 * @param {Object} data - The data to fill in the PDF
 * @param {string} templateUrl - Optional custom template URL
 * @param {boolean} lockFields - If true, sets all form fields to read-only
 */
export const generateLeasePdfBytes = async (data, templateUrl = null, lockFields = false) => {
    try {
        console.log('===== Starting PDF Generation =====')
        console.log('Template URL:', templateUrl)
        console.log('Data received:', {
            landlord: data.landlord?.name,
            tenant: data.tenant?.name,
            property: data.property?.street_address || data.property?.address,
            lease: {
                rent: data.lease?.monthly_rent,
                deposit: data.lease?.security_deposit,
                start: data.lease?.start_date
            }
        })

        const url = templateUrl || '/standard-lease.pdf'
        const province = data.property?.province?.toUpperCase() || 'NL'

        // Fetch the PDF with safe fallback if URL is expired or unreachable
        let existingPdfBytes
        try {
            const response = await fetch(url)
            if (!response.ok) throw new Error(`HTTP status ${response.status}`)
            existingPdfBytes = await response.arrayBuffer()
        } catch (fetchErr) {
            console.warn(`Template at ${url} failed to load, falling back to /standard-lease.pdf:`, fetchErr)
            const fallbackResp = await fetch('/standard-lease.pdf')
            existingPdfBytes = await fallbackResp.arrayBuffer()
        }

        // Load a PDFDocument from the existing PDF bytes
        const pdfDoc = await PDFDocument.load(existingPdfBytes)

        // Get the form containing all fields
        const form = pdfDoc.getForm()

        // Helper to set text field
        const setField = (name, value) => {
            if (value === undefined || value === null || value === '') return
            try {
                const field = form.getTextField(name)
                field.setText(String(value))
                console.log(`✓ Set field "${name}" = "${String(value).substring(0, 30)}..."`)
            } catch (err) {
                // console.warn(`✗ Field not found or not a text field: ${name}`)
            }
        }

        // Helper to resolve a checkbox value with override support.
        const resolveCheckbox = (overrideKey, defaultValue) => {
            if (data.checkboxes && overrideKey in data.checkboxes) {
                return data.checkboxes[overrideKey]
            }
            return defaultValue
        }

        // Helper to check checkbox
        const checkField = (name, condition = true) => {
            try {
                const field = form.getCheckBox(name)
                if (condition) {
                    field.check()
                } else {
                    field.uncheck()
                }
            } catch (err) {
                // console.warn(`Field not found or not a checkbox: ${name}`)
            }
        }

        if (province === 'BC') {
            console.log('Using BC Provincial Mapping (#RTB-1)')
            const { textFields, checkBoxes } = getBcFieldMapping(data)

            // 1. Populate all default BC fields
            Object.entries(textFields).forEach(([key, val]) => {
                setField(key, val)
            })

            Object.entries(checkBoxes).forEach(([key, val]) => {
                const overrideVal = resolveCheckbox(key, val)
                checkField(key, overrideVal)
            })

            // 2. If user provided pdfFormValues, apply them on top as specific overrides
            if (data.pdfFormValues && Object.keys(data.pdfFormValues).length > 0) {
                console.log(`Applying ${Object.keys(data.pdfFormValues).length} user-edited pdfFormValues overrides`)
                Object.entries(data.pdfFormValues).forEach(([key, val]) => {
                    if (typeof val === 'boolean') {
                        checkField(key, val)
                    } else if (val !== undefined && val !== null) {
                        setField(key, val)
                    }
                })
            }
        } else {
            // --- NL / STANDARD MAPPING ---
            console.log('Using NL/Standard Mapping')

            // LANDLORD(S)
            setField('Landlord company name and owner name', data.landlord?.name)
            setField('Street Number and Name for service', data.landlord?.address_line1)
            setField('Apartment Number', data.landlord?.address_line2)
            setField('City or Town', data.landlord?.city)
            setField('Province', data.landlord?.province)
            setField('Postal Code', data.landlord?.postal_code)
            setField('Email', data.landlord?.email)
            setField('Telephone', data.landlord?.phone)

            // TENANT(S)
            setField('Tenant 1 Name', data.tenant?.name)
            setField('Email_2', data.tenant?.email)
            setField('TelephoneCellular', data.tenant?.phone)

            // AGENT (N/A)
            setField('Agent Name company name and owner name', 'N/A')
            setField('Street Number and Name', 'N/A')
            setField('City or Town_2', 'N/A')

            // PROPERTY
            setField('Text3', data.property?.street_address || data.property?.address)
            setField('Text4', data.property?.apartment_number)
            setField('City or Town_3', data.property?.city)
            setField('Postal Code_3', data.property?.postal_code)

            // RENT
            setField('The tenant will pay rent in the amount of', data.lease?.monthly_rent ? `$${data.lease.monthly_rent}` : '')
            checkField('per month on the', resolveCheckbox('rentPayableMonthly', true))
            setField('day of each month', '1st')

            // DEPOSIT
            if (resolveCheckbox('securityDepositRequired', !!data.lease?.security_deposit)) {
                checkField('Security deposit has been paid in the amount of', true)
                setField('undefined_2', `$${data.lease?.security_deposit || ''}`)
                setField('on', new Date().toLocaleDateString('en-US'))
            } else {
                checkField('Security deposit is not required', true)
            }

            // Apply user overrides if any
            if (data.pdfFormValues && Object.keys(data.pdfFormValues).length > 0) {
                Object.entries(data.pdfFormValues).forEach(([key, val]) => {
                    if (typeof val === 'boolean') {
                        checkField(key, val)
                    } else if (val !== undefined && val !== null) {
                        setField(key, val)
                    }
                })
            }
        }

        // --- SIGNATURES ---
        const pages = pdfDoc.getPages()
        const lastPage = pages[pages.length - 1]

        const embedSignature = async (base64Data, rect) => {
            if (!base64Data) return
            try {
                const rawData = base64Data.replace(/^data:image\/\w+;base64,/, '')
                const imageBytes = Uint8Array.from(atob(rawData), c => c.charCodeAt(0))
                const image = await pdfDoc.embedPng(imageBytes)
                const { width, height } = image.scaleToFit(rect.width, rect.height)
                lastPage.drawImage(image, { x: rect.x, y: rect.y, width, height })
            } catch (err) {
                console.error('Failed to embed signature:', err)
            }
        }

        if (data.landlordSignature) {
            let baseX = 33.7, baseY = 593.1
            let sigWidth = 200, sigHeight = 45

            if (province === 'BC') {
                // BC RTB-1 Page 6 landlord signature line
                baseX = 90
                baseY = 530
                sigWidth = 220
                sigHeight = 35
            }

            const offsetX = data.signaturePosition?.x || 0
            const offsetY = data.signaturePosition?.y || 0
            await embedSignature(data.landlordSignature, {
                x: baseX + offsetX, y: baseY + offsetY, width: sigWidth, height: sigHeight
            })
        }

        if (data.tenantSignature) {
            let baseX = 34.7, baseY = 474.1 - 10
            let sigWidth = 200, sigHeight = 45

            if (province === 'BC') {
                // BC RTB-1 Page 6 tenant signature line
                baseX = 85
                baseY = 390
                sigWidth = 220
                sigHeight = 35
            }

            await embedSignature(data.tenantSignature, {
                x: baseX, y: baseY, width: sigWidth, height: sigHeight
            })
        }

        // Lock form fields if requested
        if (lockFields) {
            const fields = form.getFields()
            fields.forEach(field => {
                try { field.enableReadOnly() } catch (err) { }
            })
        }

        // Flatten the form to bake field values directly into the PDF page content.
        try {
            form.flatten()
            console.log('✓ Form flattened successfully – field values baked into pages')
            return await pdfDoc.save()
        } catch (flattenErr) {
            console.warn('Form flatten failed, falling back to updateFieldAppearances:', flattenErr.message)
            return await pdfDoc.save({ updateFieldAppearances: true })
        }
    } catch (error) {
        console.error('Error generating PDF:', error)
        throw error
    }
}

/**
 * Utility to trigger download of PDF bytes
 */
export const downloadPdfBlob = (pdfBytes, fileName) => {
    const blob = new Blob([pdfBytes], { type: 'application/pdf' })
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = fileName
    link.click()
}
