import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { historyService } from '../history'

describe('History Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('fetchPropertyHistory', () => {
        it('should fetch property history successfully', async () => {
            const mockData = { history: [{ id: 'h1' }] }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await historyService.fetchPropertyHistory({ userId: 'user123', propertyId: 'p1' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('history/properties?'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })
    })

    describe('fetchTenantHistory', () => {
        it('should fetch tenant history successfully', async () => {
            const mockData = { history: [{ id: 'h2' }] }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await historyService.fetchTenantHistory({ userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('history/tenants?userId=user123'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })
    })

    describe('createPropertyHistoryRecord', () => {
        it('should create property history record', async () => {
            const historyData = { action: 'updated', details: 'changed rent' }
            const mockResponse = { id: 'h123', ...historyData }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await historyService.createPropertyHistoryRecord({ historyData, userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('history/properties'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ historyData, userId: 'user123' })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('createTenantHistoryRecord', () => {
        it('should create tenant history record', async () => {
            const historyData = { action: 'created', details: 'new tenant' }
            const mockResponse = { id: 'h124', ...historyData }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await historyService.createTenantHistoryRecord({ historyData, userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('history/tenants'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ historyData, userId: 'user123' })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })
})
