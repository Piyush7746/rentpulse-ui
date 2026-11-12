import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { paymentsService } from '../payments'

describe('Payments Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('fetchPayments', () => {
        it('should fetch payments successfully', async () => {
            const mockData = { payments: [{ id: 'p1', amount: 1000, status: 'paid' }], total: 1 }
            global.fetch.mockResolvedValueOnce({ ok: true, json: async () => mockData })

            const result = await paymentsService.fetchPayments({ userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('payments?'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })
    })

    describe('createPayment', () => {
        it('should create payment successfully', async () => {
            const paymentData = { amount: 1500, due_date: '2024-01-01', status: 'pending' }
            const mockResponse = { id: 'p123', ...paymentData }
            global.fetch.mockResolvedValueOnce({ ok: true, json: async () => mockResponse })

            const result = await paymentsService.createPayment({ paymentData, userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('payments'),
                expect.objectContaining({ method: 'POST' })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('markPaymentAsPaid', () => {
        it('should mark payment as paid', async () => {
            const mockResponse = { id: 'p123', status: 'paid', paid_date: '2024-01-15' }
            global.fetch.mockResolvedValueOnce({ ok: true, json: async () => mockResponse })

            const result = await paymentsService.markPaymentAsPaid('p123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('payments/p123/paid'),
                expect.objectContaining({ method: 'PATCH' })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('deletePayment', () => {
        it('should delete payment successfully', async () => {
            global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'p123' }) })

            const result = await paymentsService.deletePayment('p123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('payments/p123'),
                expect.objectContaining({ method: 'DELETE' })
            )
        })
    })
})
