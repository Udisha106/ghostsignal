import { Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { OnboardingLayout } from './components/OnboardingLayout'
import { RequireIdentity } from './components/RequireIdentity'
import AddContact from './pages/AddContact'
import Compose from './pages/Compose'
import Contacts from './pages/Contacts'
import CreateIdentity from './pages/CreateIdentity'
import Dashboard from './pages/Dashboard'
import DevPreview from './pages/DevPreview'
import History from './pages/History'
import IdentityDetails from './pages/IdentityDetails'
import NotFound from './pages/NotFound'
import Scan from './pages/Scan'
import Welcome from './pages/Welcome'
import ContactDetails from './pages/ContactDetails'

export default function App() {
  return (
    <Routes>
      <Route element={<OnboardingLayout />}>
        <Route path="/" element={<Welcome />} />
        <Route path="/create-identity" element={<CreateIdentity />} />
      </Route>

      <Route element={<RequireIdentity />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/identity" element={<IdentityDetails />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/contacts/add" element={<AddContact />} />
          <Route path="/contacts/:id" element={<ContactDetails />} />
          <Route path="/compose" element={<Compose />} />
          <Route path="/scan" element={<Scan />} />
          <Route path="/history" element={<History />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>

      <Route path="/dev" element={<DevPreview />} />
    </Routes>
  )
}