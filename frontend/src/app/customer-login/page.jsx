'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AuthPanel from '@/components/AuthPanel'
import { useAuth } from '@/context/AuthContext'

function CustomerAuth() {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { customerLogin, customerRegister } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isLogin) {
        await customerLogin(formData.email, formData.password)
      } else {
        await customerRegister(formData.name, formData.email, formData.password)
      }
      router.push('/')
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const switchMode = () => {
    setIsLogin(!isLogin)
    setError('')
    setFormData({ name: '', email: '', password: '' })
  }

  return (
    <AuthPanel title={isLogin ? 'Sign in' : 'Create an account'} error={error}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {!isLogin && (
          <div>
            <label htmlFor="name" className="field-label">Full name</label>
            <input id="name" name="name" required autoComplete="name" value={formData.name} onChange={handleChange} className="field" />
          </div>
        )}
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" value={formData.email} onChange={handleChange} className="field" />
        </div>
        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <input id="password" name="password" type="password" required value={formData.password} onChange={handleChange}
            autoComplete={isLogin ? 'current-password' : 'new-password'} className="field" />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full text-lg">
          {loading ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-[17px]">
        {isLogin ? 'New here?' : 'Already have an account?'}{' '}
        <button onClick={switchMode} className="link min-h-[44px]">{isLogin ? 'Create an account' : 'Sign in'}</button>
      </p>
    </AuthPanel>
  )
}

export default CustomerAuth
