import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const AdminContext = createContext()

export const useAdmin = () => {
  const context = useContext(AdminContext)
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider')
  }
  return context
}

export const AdminProvider = ({ children }) => {
  const { user } = useAuth()
  const [adminUser, setAdminUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (user) {
      checkAdminStatus()
    } else {
      setAdminUser(null)
      setIsAdmin(false)
      setLoading(false)
    }
  }, [user])

  const checkAdminStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle()

      if (error) {
        console.warn('Admin query error:', error.message)
      } else if (data) {
        setAdminUser(data)
        setIsAdmin(true)

        // Update last login
        await supabase
          .from('admin_users')
          .update({ last_login: new Date().toISOString() })
          .eq('id', data.id)
        return
      }

      setAdminUser(null)
      setIsAdmin(false)
    } catch (error) {
      console.error('Error checking admin status:', error)
      setAdminUser(null)
      setIsAdmin(false)
    } finally {
      setLoading(false)
    }
  }

  const logActivity = async (actionType, resourceType, resourceId, details = {}) => {
    if (!adminUser) return

    try {
      await supabase.rpc('log_admin_activity', {
        p_admin_id: adminUser.id,
        p_action_type: actionType,
        p_resource_type: resourceType,
        p_resource_id: resourceId,
        p_details: details
      })
    } catch (error) {
      console.error('Error logging admin activity:', error)
    }
  }

  const value = {
    adminUser,
    isAdmin,
    loading,
    logActivity
  }

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  )
}
