import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { propertiesService } from '../properties'

describe('Properties Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('fetchProperties', () => {
        it('should fetch properties successfully with query parameters', async () => {
            const mockData = {
                properties: [{ id: '1', title: 'Test Property' }],
                total: 1
            }

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await propertiesService.fetchProperties({
                userId: 'user123',
                page: 1,
                limit: 20,
                searchTerm: 'test'
            })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('properties?'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })

        it('should handle fetch errors', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ error: 'Unauthorized' })
            })

            await expect(
                propertiesService.fetchProperties({ userId: 'user123' })
            ).rejects.toThrow('Unauthorized')
        })
    })

    describe('createProperty', () => {
        it('should create property successfully', async () => {
            const propertyData = {
                title: 'New Property',
                address: '123 Main St',
                rent: 2000
            }
            const mockResponse = { id: 'prop123', ...propertyData }

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await propertiesService.createProperty({
                propertyData,
                userId: 'user123'
            })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/properties'),
                expect.objectContaining({
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ propertyData, userId: 'user123' })
                })
            )
            expect(result).toEqual(mockResponse)
        })

        it('should handle creation errors', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ error: 'Validation failed' })
            })

            await expect(
                propertiesService.createProperty({
                    propertyData: {},
                    userId: 'user123'
                })
            ).rejects.toThrow('Validation failed')
        })
    })

    describe('updateProperty', () => {
        it('should update property successfully', async () => {
            const propertyData = { title: 'Updated Property' }
            const mockResponse = { id: 'prop123', ...propertyData }

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await propertiesService.updateProperty({
                id: 'prop123',
                propertyData
            })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/properties/prop123'),
                expect.objectContaining({
                    method: 'PUT',
                    body: JSON.stringify({ propertyData })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('getPropertyById', () => {
        it('should fetch single property by ID', async () => {
            const mockProperty = { id: 'prop123', title: 'Test Property' }

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockProperty
            })

            const result = await propertiesService.getPropertyById('prop123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('properties/prop123'),
                expect.any(Object)
            )
            expect(result).toEqual(mockProperty)
        })

        it('should handle not found errors', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ error: 'Property not found' })
            })

            await expect(
                propertiesService.getPropertyById('invalid-id')
            ).rejects.toThrow('Property not found')
        })
    })

    describe('deleteProperty', () => {
        it('should delete property successfully', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: 'prop123' })
            })

            const result = await propertiesService.deleteProperty('prop123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/properties/prop123'),
                expect.objectContaining({ method: 'DELETE' })
            )
            expect(result).toBe('prop123')
        })

        it('should handle deletion errors with error codes', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ error: 'Property has active leases', code: 'HAS_DEPENDENCIES' })
            })

            try {
                await propertiesService.deleteProperty('prop123')
            } catch (error) {
                expect(error.message).toBe('Property has active leases')
                expect(error.code).toBe('HAS_DEPENDENCIES')
            }
        })
    })
})
