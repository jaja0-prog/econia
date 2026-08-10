import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <i className="fas fa-circle-notch fa-spin text-brand-600 text-2xl" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (!user.onboardingCompleted) return <Navigate to="/onboarding" replace />

  return <>{children}</>
}
