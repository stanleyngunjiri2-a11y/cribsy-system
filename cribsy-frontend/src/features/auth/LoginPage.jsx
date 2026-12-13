// OWNER: Member 1 - Stanley.
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthCard from './AuthCard'
import PasswordField from './PasswordField'
import FormField from '../../components/shared/FormField'
import Button from '../../components/shared/Button'
import { useAuth } from '../../context/AuthContext'
import { isEmail } from './validators'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, googleLogin } = useAuth()

  const googleButtonRef = useRef(null)
  const googleCallbackRef = useRef(null)

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleError, setGoogleError] = useState('')
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleCredential, setGoogleCredential] = useState('')
  const [googleDetailsRequired, setGoogleDetailsRequired] = useState(false)
  const [googleRole, setGoogleRole] = useState('tenant')
  const [googlePhone, setGooglePhone] = useState('')

  function continueToVerification(response) {
    if (!response?.verification_required) {
      throw new Error('The server did not confirm the verification step.')
    }

    const email = response.email?.trim().toLowerCase()

    if (!email) {
      throw new Error('The server did not return an email address.')
    }

    sessionStorage.setItem('cribsy_pending_verification_email', email)

    navigate('/verify', {
      state: { email, from: location.state?.from },
    })
  }

  async function handleGoogleCredential(response) {
    if (!response?.credential) {
      setGoogleError('Google did not return a valid credential.')
      return
    }

    setGoogleLoading(true)
    setGoogleError('')

    try {
      const result = await googleLogin({
        id_token: response.credential,
      })

      setGoogleDetailsRequired(false)
      setGoogleCredential('')
      continueToVerification(result)
    } catch (error) {
      const fields = error.data?.fields || {}
      const needsDetails =
        error.status === 400 &&
        (
          Boolean(fields.role) ||
          Boolean(fields.phone) ||
          /additional account details/i.test(error.message || '')
        )

      if (needsDetails) {
        setGoogleCredential(response.credential)
        setGoogleDetailsRequired(true)
        setGoogleError('Complete the details below to create your Cribsy account.')
      } else {
        setGoogleError(error.message || 'Google sign-in failed. Please try again.')
      }
    } finally {
      setGoogleLoading(false)
    }
  }

  useEffect(() => {
    googleCallbackRef.current = handleGoogleCredential
  })

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !googleButtonRef.current) return

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: response => googleCallbackRef.current?.(response),
      })

      googleButtonRef.current.innerHTML = ''

      window.google.accounts.id.renderButton(
        googleButtonRef.current,
        {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: 320,
        }
      )
    }

    let script = document.querySelector('script[data-google-identity]')

    if (window.google?.accounts?.id) {
      initializeGoogle()
      return
    }

    const handleLoad = () => initializeGoogle()
    const handleError = () => {
      setGoogleError('Unable to load Google sign-in. Please refresh and try again.')
    }

    if (!script) {
      script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.dataset.googleIdentity = 'true'
      document.head.appendChild(script)
    }

    script.addEventListener('load', handleLoad)
    script.addEventListener('error', handleError)

    return () => {
      script.removeEventListener('load', handleLoad)
      script.removeEventListener('error', handleError)
    }
  }, [])

  async function handleGoogleDetailsSubmit(event) {
    event.preventDefault()

    if (!googlePhone.trim() || googlePhone.trim().length < 9) {
      setGoogleError('Enter a valid phone number with at least 9 characters.')
      return
    }

    setGoogleLoading(true)
    setGoogleError('')

    try {
      const response = await googleLogin({
        id_token: googleCredential,
        role: googleRole,
        phone: googlePhone.trim(),
      })

      setGoogleDetailsRequired(false)
      setGoogleCredential('')
      continueToVerification(response)
    } catch (error) {
      setGoogleError(error.message || 'Unable to complete Google sign-in.')
    } finally {
      setGoogleLoading(false)
    }
  }

  function handleChange(e) {
    setValues((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }))
    setErrors((current) => ({ ...current, [e.target.name]: '' }))
    setServerError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const next = {}

    if (!isEmail(values.email)) next.email = 'Enter a valid email address.'
    if (!values.password) next.password = 'Enter your password.'

    setErrors(next)
    setServerError('')

    if (Object.keys(next).length) return

    setLoading(true)

    try {
      const email = values.email.trim().toLowerCase()
      const response = await login(email, values.password)

      continueToVerification({ ...response, email })
    } catch (error) {
      setServerError(error.message || 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Sign in"
      subtitle="Welcome back to RentConnect."
      footer={
        <>
          New here?{' '}
          <Link
            className="text-emerald-700 underline"
            to="/register"
            state={{ from: location.state?.from }}
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {location.state?.registered && (
          <p role="status" className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
            Your account was created successfully. Sign in to continue.
          </p>
        )}

        <FormField id="email" name="email" label="Email" type="email"
          autoComplete="email" value={values.email}
          onChange={handleChange} error={errors.email} />

        <PasswordField id="password" name="password" label="Password"
          autoComplete="current-password" value={values.password}
          onChange={handleChange} error={errors.password} />

        <Link className="text-sm text-emerald-700 underline" to="/forgot-password">
          Forgot password?
        </Link>

        {serverError && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {serverError}
          </p>
        )}

        <Button type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Continue'}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
          Or continue with
        </span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      {GOOGLE_CLIENT_ID ? (
        <div className="flex min-h-10 justify-center">
          <div ref={googleButtonRef} />
        </div>
      ) : (
        <p className="text-center text-sm text-amber-700">
          Google sign-in needs to be configured.
        </p>
      )}

      {googleLoading && (
        <p className="mt-3 text-center text-sm text-gray-500" role="status">
          Connecting to Google...
        </p>
      )}

      {googleDetailsRequired && (
        <form
          onSubmit={handleGoogleDetailsSubmit}
          className="mt-5 flex flex-col gap-4 border border-gray-200 p-4"
        >
          <p className="text-sm text-gray-700">
            Complete these details to finish creating your account.
          </p>

          <div>
            <label htmlFor="google-role" className="mb-1 block text-sm font-medium">
              Account type
            </label>
            <select
              id="google-role"
              value={googleRole}
              onChange={event => setGoogleRole(event.target.value)}
              className="w-full border border-gray-300 bg-white px-3 py-3 text-sm"
            >
              <option value="tenant">Tenant</option>
              <option value="landlord">Landlord</option>
            </select>
          </div>

          <div>
            <label htmlFor="google-phone" className="mb-1 block text-sm font-medium">
              Phone number
            </label>
            <input
              id="google-phone"
              type="tel"
              autoComplete="tel"
              value={googlePhone}
              onChange={event => setGooglePhone(event.target.value)}
              placeholder="Enter your phone number"
              className="w-full border border-gray-300 px-3 py-3 text-sm"
            />
          </div>

          <Button type="submit" disabled={googleLoading}>
            {googleLoading ? 'Creating account...' : 'Continue'}
          </Button>
        </form>
      )}

      {googleError && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {googleError}
        </p>
      )}
    </AuthCard>
  )
}

export default LoginPage
