import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { documentsService } from '../documents'

describe('Documents Service API', () => {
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

    describe('fetchDocuments', () => {
        it('should fetch documents successfully', async () => {
            const mockData = { documents: [{ id: 'd1' }] }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockData
            })

            const result = await documentsService.fetchDocuments('user123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('documents?userId=user123'),
                expect.any(Object)
            )
            expect(result).toEqual(mockData)
        })
    })

    describe('createDocument', () => {
        it('should create document with file upload', async () => {
            const documentData = { title: 'Lease', file: 'file-content' }
            const mockResponse = { id: 'd123' }
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse
            })

            const result = await documentsService.createDocument({ documentData, userId: 'user123' })

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('documents'),
                expect.objectContaining({ method: 'POST' })
            )
            expect(result).toEqual(mockResponse)
        })
    })

    describe('deleteDocument', () => {
        it('should delete document successfully', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ id: 'd123' })
            })

            const result = await documentsService.deleteDocument('d123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('documents/d123'),
                expect.objectContaining({ method: 'DELETE' })
            )
        })
    })
})
