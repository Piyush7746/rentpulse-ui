import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { authService } from '../auth'

describe('Auth Service API', () => {
    beforeEach(() => {
        global.fetch = vi.fn()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('signUp', () => {
        it('should sign up successfully', async () => {
            const mockData = { user: { id: 'user123', email: 'test@example.com' }, session: {} }
            global.fetch.mockResolvedValueOnce({ ok: true, json: async () => mockData })

            const result = await authService.signUp('test@example.com', 'password123', 'landlord')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/auth/signup'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ email: 'test@example.com', password: 'password123', userType: 'landlord' })
                })
            )
            expect(result).toEqual({ data: mockData })
        })

        it('should handle signup errors', async () => {
            global.fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Email already exists' }) })

            const result = await authService.signUp('duplicate@example.com', 'password123')

            expect(result.error).toBe('Email already exists')
        })
    })

    describe('signIn', () => {
        it('should sign in successfully', async () => {
            const mockData = { user: { id: 'user123' }, session: { access_token: 'token' } }
            global.fetch.mockResolvedValueOnce({ ok: true, json: async () => mockData })

            const result = await authService.signIn('test@example.com', 'password123')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/auth/signin'),
                expect.objectContaining({ method: 'POST' })
            )
            expect(result).toEqual({ data: mockData })
        })

        it('should handle invalid credentials', async () => {
            global.fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Invalid credentials' }) })

            const result = await authService.signIn('test@example.com', 'wrongpassword')

            expect(result.error).toBe('Invalid credentials')
        })
    })

    describe('verifyOtp', () => {
        it('should verify OTP successfully', async () => {
            const mockData = { session: { access_token: 'token' } }
            global.fetch.mockResolvedValueOnce({ ok: true, json: async () => mockData })

            const result = await authService.verifyOtp('test@example.com', '123456', 'signup')

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/auth/verify-otp'),
                expect.objectContaining({
                    body: JSON.stringify({ email: 'test@example.com', token: '123456', type: 'signup' })
                })
            )
            expect(result).toEqual({ data: mockData })
        })
    })

    describe('signOut', () => {
        it('should sign out successfully', async () => {
            global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({}) })

            const result = await authService.signOut()

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/auth/signout'),
                expect.objectContaining({ method: 'POST' })
            )
            expect(result.error).toBeNull()
        })
    })

    describe('getSession', () => {
        it('should get session successfully', async () => {
            const mockSession = { user: { id: 'user123' }, access_token: 'token' }
            // Mock localStorage to return the session
            Storage.prototype.getItem = vi.fn(() => JSON.stringify(mockSession))

            const result = await authService.getSession()

            expect(result.session).toEqual(mockSession)
            expect(result.error).toBeNull()
        })
    })
})
