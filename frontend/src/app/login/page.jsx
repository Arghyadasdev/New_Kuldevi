'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AuthPanel from '@/components/AuthPanel'
import { useAuth } from '@/context/AuthContext'
import { useLang } from '@/context/LangContext'

function Login() {
  const { login } = useAuth()
  const { t } = useLang()
  const router = useRouter()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.username, form.password)
      router.push('/admin')
    } catch (err) {
      setError(err.message || t('invalidCreds'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthPanel title={t('adminLoginTitle')} error={error}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="username" className="field-label">{t('username')}</label>
          <input id="username" value={form.username} required autoComplete="username" className="field"
            onChange={(e) => setForm({ ...form, username: e.target.value })} />
        </div>
        <div>
          <label htmlFor="password" className="field-label">{t('password')}</label>
          <input id="password" type="password" value={form.password} required autoComplete="current-password" className="field"
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full text-lg">
          {loading ? t('signingIn') : t('signIn')}
        </button>
      </form>
    </AuthPanel>
  )
}

export default Login
