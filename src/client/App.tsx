import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { ToastProvider } from './components/ui/Toast'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AppLayout } from './components/AppLayout'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import OnboardingPage from './pages/OnboardingPage'

import DashboardPage from './pages/DashboardPage'
import ProjectsPage from './pages/ProjectsPage'
import TitleGeneratorPage from './pages/tools/TitleGeneratorPage'
import DescriptionGeneratorPage from './pages/tools/DescriptionGeneratorPage'
import ListingOptimizerPage from './pages/tools/ListingOptimizerPage'
import ProfitCalculatorPage from './pages/tools/ProfitCalculatorPage'
import CreateListingWizardPage from './pages/CreateListingWizardPage'

import MarketProductsPage from './pages/market/MarketProductsPage'
import MarketCompetitionPage from './pages/market/MarketCompetitionPage'
import MarketTrendsPage from './pages/market/MarketTrendsPage'
import MarketKeywordsPage from './pages/market/MarketKeywordsPage'
import MarketOpportunitiesPage from './pages/market/MarketOpportunitiesPage'

import AssistantPage from './pages/AssistantPage'
import HistoryPage from './pages/HistoryPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />

              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="tools/title-generator" element={<TitleGeneratorPage />} />
                <Route path="tools/description-generator" element={<DescriptionGeneratorPage />} />
                <Route path="tools/listing-optimizer" element={<ListingOptimizerPage />} />
                <Route path="tools/profit-calculator" element={<ProfitCalculatorPage />} />
                <Route path="create-listing" element={<CreateListingWizardPage />} />

                <Route path="market/products" element={<MarketProductsPage />} />
                <Route path="market/competition" element={<MarketCompetitionPage />} />
                <Route path="market/trends" element={<MarketTrendsPage />} />
                <Route path="market/keywords" element={<MarketKeywordsPage />} />
                <Route path="market/opportunities" element={<MarketOpportunitiesPage />} />

                <Route path="assistant" element={<AssistantPage />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  )
}
