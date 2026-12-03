import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import Portal from './Portal.jsx'
import { AuthProvider } from './AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter><AuthProvider><Routes>
      <Route path="/" element={<><div className="border-b border-emerald-100 bg-emerald-50 px-4 py-2 text-center text-sm text-emerald-950">New MongoDB-backed edition? <Link className="font-semibold underline" to="/login">Open Portfolio Tracker 2</Link></div><App /></>} />
      <Route path="/login" element={<Portal />} /><Route path="/register" element={<Portal />} /><Route path="/workspace" element={<Portal />} />
    </Routes></AuthProvider></BrowserRouter>
  </StrictMode>,
)
