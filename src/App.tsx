import { Routes, Route, Navigate } from 'react-router-dom'
import { Login, Admin } from './Admin'
import Tienda from './Tienda'

export default function App() {
  return <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/admin" element={<Admin />} />
    <Route path="/*" element={<Tienda />} />
    <Route path="*" element={<Navigate to="/" />} />
  </Routes>
}
