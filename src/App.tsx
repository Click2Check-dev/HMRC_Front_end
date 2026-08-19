import { Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { CaseListPage } from '@/pages/CaseListPage'
import { NewCasePage } from '@/pages/NewCasePage'
import { CaseDetailPage } from '@/pages/CaseDetailPage'
import { LoginPage } from '@/pages/LoginPage'
import { AuthProvider } from '@/lib/authContext'

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<CaseListPage />} />
            <Route path="/new" element={<NewCasePage />} />
            <Route path="/cases/:id" element={<CaseDetailPage />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
