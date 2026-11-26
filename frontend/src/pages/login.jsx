import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import RoleSelector from '../components/RoleSelector'
import TextField from '../components/TextField'
import { ROLES } from '../roles'

export default function Login() {
  const navigate = useNavigate()
  const [role, setRole] = useState('boarder')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})

  const roleLabel = ROLES.find((r) => r.id === role).label

  function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (!identifier.trim()) next.identifier = 'Enter your username or email'
    if (!password) next.password = 'Enter your password'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    // TEMPORARY: no backend yet. Replace with the Laravel login API call later.
    // The role ids (boarder, landlord, lgu) match the portal paths.
    navigate(`/${role}`)
  }

  return (
    <AuthLayout>
      <h1 className="text-xl font-semibold text-slate-900 mb-5">Welcome Back!</h1>

      <RoleSelector roles={ROLES} value={role} onChange={setRole} />

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <TextField
          label="Username or Email"
          type="text"
          placeholder="janedoe@gmail.com"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          error={errors.identifier}
        />
        <TextField
          label="Password"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        <div className="text-right">
          <a href="#" className="text-xs text-slate-700 hover:underline">
            Forgot Password?
          </a>
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-brand py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Log in as {roleLabel}
        </button>

        <p className="text-center text-xs text-slate-500">Or</p>

        <button
          type="button"
          className="w-full rounded-md bg-brand py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Continue With Google
        </button>
      </form>

      <p className="text-center text-xs text-slate-700 mt-8">
        Don't have an account?{' '}
        <Link to="/signup" className="font-medium text-brand hover:underline">
          Sign Up
        </Link>
      </p>
    </AuthLayout>
  )
}