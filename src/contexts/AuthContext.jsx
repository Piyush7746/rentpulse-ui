import React, { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../backend/services/auth'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      const { session: initialSession } = await authService.getSession()
      setSession(initialSession)
      setUser(initialSession?.user ?? null)
      setLoading(false)
    }

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = authService.onAuthStateChange(
      async (event, newSession) => {
        setSession(newSession)
        setUser(newSession?.user ?? null)
        if (newSession) {
          supabase.auth.setSession(newSession)
        }
        setLoading(false)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  const signUp = async (email, password, userType = 'landlord', fullName, captchaToken, consentMetadata = {}) => {
    const { data, error } = await authService.signUp(email, password, userType, fullName, captchaToken, consentMetadata)
    if (data?.session) {
      setSession(data.session)
      setUser(data.session.user)
      await supabase.auth.setSession(data.session)
    }
    return { data, error }
  }

  const signIn = async (email, password, captchaToken) => {
    const { data, error } = await authService.signIn(email, password, captchaToken)
    if (data?.session) {
      setSession(data.session)
      setUser(data.session.user)
      await supabase.auth.setSession(data.session)
    }
    return { data, error }
  }

  const verifyOtp = async (email, token, type = 'signup') => {
    const { data, error } = await authService.verifyOtp(email, token, type)
    if (data?.session) {
      setSession(data.session)
      setUser(data.session.user)
      await supabase.auth.setSession(data.session)
    }
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await authService.signOut()
    setSession(null)
    setUser(null)
    localStorage.removeItem('active_organization_id')
    // Clear Supabase client session if it exists to be safe
    await supabase.auth.signOut()
    return { error }
  }

  const resetPassword = async (email, captchaToken) => {
    const { data, error } = await authService.resetPassword(email, captchaToken)
    return { data, error }
  }

  const updatePassword = async (newPassword, token) => {
    const { data, error } = await authService.updatePassword(newPassword, token)
    return { data, error }
  }

  const value = {
    user,
    session,
    signUp,
    signIn,
    verifyOtp,
    signOut,
    resetPassword,
    updatePassword,
    loading,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}