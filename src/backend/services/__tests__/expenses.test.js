import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { expensesService } from '../expenses'

describe('Expenses Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('fetchExpenses', () => {
        it('should fetch expenses successfully', async () => {
            const mockData = { expenses: [{ id: 'e1' }] }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await expensesService.fetchExpenses('user123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('expenses?userId=user123'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })
    })

    describe('createExpense', () => {
        it('should create expense successfully', async () => {
            const expenseData = { amount: 50.00, category: 'Maintenance' }
            const mockResponse = { id: 'e123', ...expenseData }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await expensesService.createExpense({ expenseData, userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('expenses'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ expenseData, userId: 'user123' })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('updateExpense', () => {
        it('should update expense successfully', async () => {
            const expenseData = { amount: 75.00 }
            const mockResponse = { id: 'e123', ...expenseData }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await expensesService.updateExpense({ id: 'e123', expenseData })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('expenses/e123'),
                expect.objectContaining({
                    method: 'PUT',
                    body: JSON.stringify({ expenseData })
                })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('deleteExpense', () => {
        it('should delete expense successfully', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: 'e123' })
            })

            const result = await expensesService.deleteExpense('e123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('expenses/e123'),
                expect.objectContaining({ method: 'DELETE' })
            )
            expect(result).toBe('e123')
        })
    })
})
