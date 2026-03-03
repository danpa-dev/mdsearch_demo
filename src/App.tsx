import { NavLink, Route, Routes } from 'react-router-dom'
import { FindCarePage } from './pages/FindCarePage'
import { HomePage } from './pages/HomePage'
import { MethodologyPage } from './pages/MethodologyPage'
import { ProviderAdminPage } from './pages/ProviderAdminPage'

function App() {
  return (
    <div className="app-shell">
      <nav className="top-nav">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/find-care">Find Care</NavLink>
        <NavLink to="/provider-admin">Provider Admin</NavLink>
        <NavLink to="/methodology">Methodology</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/find-care" element={<FindCarePage />} />
        <Route path="/provider-admin" element={<ProviderAdminPage />} />
        <Route path="/methodology" element={<MethodologyPage />} />
      </Routes>
    </div>
  )
}

export default App
