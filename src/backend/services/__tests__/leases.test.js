import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { leasesService } from '../leases'

describe('Leases Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
        global.FormData = class {
            constructor() { this.data = {} }
            append(key, value) { this.data[key] = value }
        }
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('fetchLeases', () => {
        it('should fetch leases successfully', async () => {
            const mockData = { leases: [{ id: 'l1' }] }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await leasesService.fetchLeases('user123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('leases?userId=user123'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })
    })

    describe('createLease', () => {
        it('should create lease with file upload', async () => {
            const leaseData = { tenant_id: 't1', monthly_rent: 1000, leaseAgreementFile: 'file-content' }
            const mockResponse = { id: 'l123' }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await leasesService.createLease({ leaseData, userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/leases'),
                expect.objectContaining({ method: 'POST', body: expect.any(Object) })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('updateLease', () => {
        it('should update lease successfully', async () => {
            const leaseData = { monthly_rent: 1200 }
            const mockResponse = { id: 'l123', monthly_rent: 1200 }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await leasesService.updateLease({ id: 'l123', leaseData })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/leases/l123'),
                expect.objectContaining({ method: 'PUT' })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('finalizeTenantSigning', () => {
        it('should finalize lease signing', async () => {
            const mockResponse = { id: 'l123', status: 'active' }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const pdfBytes = new Uint8Array([1, 2, 3])
            const result = await leasesService.finalizeTenantSigning({
                leaseId: 'l123',
                pdfBytes,
                tenantSignedAt: '2024-01-01'
            })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/leases/finalize-signing'),
                expect.objectContaining({ method: 'POST' })
            )
            expect(result).toEqual(mockResponse)
        })
    })
})
