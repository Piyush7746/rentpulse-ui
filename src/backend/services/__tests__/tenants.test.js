import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { tenantsService } from '../tenants'

describe('Tenants Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('fetchTenants', () => {
        it('should fetch tenants with pagination and search', async () => {
            const mockData = {
                tenants: [{ id: 't1', name: 'John Doe', email: 'john@test.com' }],
                total: 1
            }

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await tenantsService.fetchTenants({
                userId: 'user123',
                page: 2,
                limit: 10,
                searchTerm: 'john'
            })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('tenants?'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })

        it('should handle fetch errors', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ error: 'Server error' })
            })

            await expect(
                tenantsService.fetchTenants({ userId: 'user123' })
            ).rejects.toThrow('Server error')
        })
    })

    describe('createTenant', () => {
        it('should create tenant successfully', async () => {
            const tenantData = {
                name: 'Alice Smith',
                email: 'alice@test.com',
                phone: '555-1234'
            }
            const mockResponse = { id: 't123', ...tenantData }

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await tenantsService.createTenant({
                tenantData,
                userId: 'user123'
            })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/tenants'),
                expect.objectContaining({
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                })
            )
            expect(result).toEqual(mockResponse)
        })

        it('should handle duplicate email errors', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ error: 'Email already exists' })
            })

            await expect(
                tenantsService.createTenant({
                    tenantData: { email: 'duplicate@test.com' },
                    userId: 'user123'
                })
            ).rejects.toThrow('Email already exists')
        })
    })

    describe('updateTenant', () => {
        it('should update tenant successfully', async () => {
            const tenantData = { name: 'Alice Johnson', phone: '555-5678' }
            const mockResponse = { id: 't123', ...tenantData }

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await tenantsService.updateTenant({
                id: 't123',
                tenantData,
                userId: 'user123'
            })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/tenants/t123'),
                expect.objectContaining({
                    method: 'PUT',
                    body: JSON.stringify({ tenantData, userId: 'user123' })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('getTenantById', () => {
        it('should fetch single tenant by ID', async () => {
            const mockTenant = { id: 't123', name: 'John Doe', email: 'john@test.com' }

            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockTenant
            })

            const result = await tenantsService.getTenantById('t123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('tenants/t123'),
                expect.any(Object)
            )
            expect(result).toEqual(mockTenant)
        })
    })

    describe('deleteTenant', () => {
        it('should delete tenant successfully', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: 't123' })
            })

            const result = await tenantsService.deleteTenant('t123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/tenants/t123'),
                expect.objectContaining({ method: 'DELETE' })
            )
            expect(result).toBe('t123')
        })

        it('should handle deletion errors', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                json: async () => ({ error: 'Cannot delete tenant with active leases' })
            })

            await expect(
                tenantsService.deleteTenant('t123')
            ).rejects.toThrow('Cannot delete tenant with active leases')
        })
    })
})
