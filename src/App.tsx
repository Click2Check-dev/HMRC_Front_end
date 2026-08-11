import { Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { CaseListPage } from '@/pages/CaseListPage'
import { NewCasePage } from '@/pages/NewCasePage'
import { CaseDetailPage } from '@/pages/CaseDetailPage'

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<CaseListPage />} />
        <Route path="/new" element={<NewCasePage />} />
        <Route path="/cases/:id" element={<CaseDetailPage />} />
      </Route>
    </Routes>
  )
}

export default App
