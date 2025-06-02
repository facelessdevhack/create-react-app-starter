import React from 'react'
import { Navigate } from 'react-router-dom'
import { Spin } from 'antd'
import { useAuth } from './AuthContext'

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50'>
        <div className='text-center'>
          <Spin size='large' />
          <div className='mt-4 text-gray-600'>Loading...</div>
        </div>
      </div>
    )
  }

  return isAuthenticated ? children : <Navigate to='/login' replace />
}

export default PrivateRoute
