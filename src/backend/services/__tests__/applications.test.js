import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { applicationsService } from '../applications'

describe('Applications Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('fetchApplications', () => {
        it('should fetch applications successfully', async () => {
            const mockData = { applications: [{ id: 'app1' }] }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await applicationsService.fetchApplications('user123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('applications?userId=user123'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })
    })

    describe('submitPublicApplication', () => {
        it('should submit public application successfully', async () => {
            const applicationData = { applicantName: 'John Doe' }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ success: true })
            })

            const result = await applicationsService.submitPublicApplication(applicationData)

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('applications/public'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ applicationData })
                })
            )
            expect(result).toBe(true)
        })
    })

    describe('updateApplicationStatus', () => {
        it('should update status successfully', async () => {
            const mockResponse = { id: 'app123', status: 'approved' }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await applicationsService.updateApplicationStatus({ id: 'app123', status: 'approved' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('applications/app123'),
                expect.objectContaining({
                    method: 'PUT',
                    body: JSON.stringify({ status: 'approved' })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('deleteApplication', () => {
        it('should delete application successfully', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: 'app123' })
            })

            const result = await applicationsService.deleteApplication('app123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('applications/app123'),
                expect.objectContaining({ method: 'DELETE' })
            )
        })
    })
})
