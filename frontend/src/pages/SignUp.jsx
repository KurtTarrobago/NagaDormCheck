import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import RoleSelector from '../components/RoleSelector'
import TextField from '../components/TextField'
import { ROLES } from '../roles'

const SIGNUP_ROLES = ROLES.filter((r) => r.id !== 'lgu')

export default function Signup() {
  const [role, setRole] = useState('boarder')
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})

  const roleLabel = SIGNUP_ROLES.find((r) => r.id === role).label

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email'
    if (form.password.length < 8) next.password = 'Use at least 8 characters'
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    // TODO: call the Laravel register API here once the backend is ready
    console.log('Sign up:', { role, fullName: form.fullName, email: form.email })
  }

  return (
    <AuthLayout>
      <h1 className="text-xl font-semibold text-slate-900 mb-5">Create your account</h1>

      <RoleSelector roles={SIGNUP_ROLES} value={role} onChange={setRole} />

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <TextField
          label="Full Name"
          type="text"
          placeholder="Jane Doe"
          value={form.fullName}
          onChange={update('fullName')}
          error={errors.fullName}
        />
        <TextField
          label="Email"
          type="email"
          placeholder="janedoe@gmail.com"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <TextField
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
        />
        <TextField
          label="Confirm Password"
          type="password"
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={update('confirmPassword')}
          error={errors.confirmPassword}
        />

        <button
          type="submit"
          className="w-full rounded-md bg-brand py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Sign up as {roleLabel}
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
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand hover:underline">
          Log In
        </Link>
      </p>
    </AuthLayout>
  )
}