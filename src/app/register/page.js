"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

export default function LoginPage() {
  const t = useTranslations('auth')
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isRegistering, setIsRegistering] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setIsRegistering(true)
    const result = await fetch('/api/auth/register', {
      method: 'post',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email: email, password: password})
    })
    setIsRegistering(false)
    if(result.success) {
      router.push('/')
      router.refresh()
    } else {
      alert(result.message)
    }
  }

  return (
    <div className="container mt-5" style={{width: '600px'}}>
      <div className="card shadow">
        <div className="card-body p-5">
          <Image width={138} height={44} className="mb25" src="/images/header-logo2.svg" alt="logo"/>
          <h2 className="text-center mb-4">{t('Register')}</h2>
          
          <form onSubmit={handleLogin}>
            <div className="mb-2">
              <label className="form-label">{t('Email')}</label>
              <input
                type="email"
                className="form-control"
                placeholder={t('Email')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-2">
              <label className="form-label">{t('Password')}</label>
              <input
                type="password"
                className="form-control"
                placeholder={t('Password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <div className="text-center my-4">
              <button className="btn btn-primary w-50" type="submit" disabled={isRegistering}>
                {isRegistering ? t('Registering') : t('Register')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}