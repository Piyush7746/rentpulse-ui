import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { maintenanceService } from '../maintenance'

describe('Maintenance Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('fetchMaintenanceRequests', () => {
        it('should fetch requests successfully', async () => {
            const mockData = { maintenance: [{ id: 'm1' }] }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await maintenanceService.fetchMaintenanceRequests('user123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('maintenance?userId=user123'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })
    })

    describe('createMaintenanceRequest', () => {
        it('should create request successfully', async () => {
            const requestData = { title: 'Fix leak' }
            const mockResponse = { id: 'm123', ...requestData }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await maintenanceService.createMaintenanceRequest({ requestData, userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/maintenance'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ requestData, userId: 'user123' })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('updateMaintenanceStatus', () => {
        it('should update status successfully', async () => {
            const mockResponse = { id: 'm123', status: 'completed' }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await maintenanceService.updateMaintenanceStatus({ id: 'm123', status: 'completed' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/maintenance/m123/status'),
                expect.objectContaining({
                    method: 'PATCH',
                    body: JSON.stringify({ status: 'completed' })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('deleteMaintenanceRequest', () => {
        it('should delete request successfully', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: 'm123' })
            })

            const result = await maintenanceService.deleteMaintenanceRequest('m123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/maintenance/m123'),
                expect.objectContaining({ method: 'DELETE' })
            )
        })
    })
})
