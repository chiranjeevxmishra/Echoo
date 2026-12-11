import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
export default function ProtectedRoute() { const { user, checking } = useAuth(); if (checking) return <div className="screen-loading"><span className="spinner"/>Connecting to Echoo…</div>; return user ? <Outlet/> : <Navigate to="/login" replace/> }
