import React, { useState, useEffect } from 'react'
import { useAppDispatch } from '../../state/AppStateProvider'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { clearAuth } from '../../state/auth'
import { useAuth } from '../../contexts/AuthContext'
import { Mail, Lock, Eye, EyeOff, Home, Building, User, Key, Clock, ArrowLeft, AlertTriangle, Shield } from 'lucide-react'
import { z } from 'zod'
import HCaptcha from '@hcaptcha/react-hcaptcha'

const authSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long')
})

// Public pages link to /auth?mode=signup&role=tenant to open the right form.
const initialParams = () => new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(() => initialParams().get('mode') !== 'signup')
  const [userType, setUserType] = useState(() => (initialParams().get('role') === 'tenant' ? 'tenant' : 'landlord')) // 'landlord' or 'tenant'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [otp, setOtp] = useState('')
  const [showOtpInput, setShowOtpInput] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [otpTimer, setOtpTimer] = useState(60)
  const [canResend, setCanResend] = useState(false)
  const [captchaToken, setCaptchaToken] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCaptchaLoaded, setIsCaptchaLoaded] = useState(false)
  const captchaRef = React.useRef(null)

  const { signIn, signUp, verifyOtp, resetPassword, updatePassword } = useAuth()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [recoveryToken, setRecoveryToken] = useState('')
  const [showDisclaimer, setShowDisclaimer] = useState(false)
  const [pendingSignup, setPendingSignup] = useState(null)

  // Clear any existing state when landing on Auth page
  useEffect(() => {
    dispatch(clearAuth())

    // Check if user arrived from password reset link
    // Supabase sends tokens in the URL hash like: #access_token=xxx&type=recovery
    const hash = window.location.hash
    console.log('Current URL hash:', hash)

    if (hash) {
      const hashParams = new URLSearchParams(hash.substring(1))
      const accessToken = hashParams.get('access_token')
      const type = hashParams.get('type')

      console.log('Access token:', accessToken ? 'present' : 'missing')
      console.log('Type:', type)

      if (accessToken && type === 'recovery') {
        console.log('Showing password reset form')
        setRecoveryToken(accessToken)
        setShowResetPassword(true)
        setIsLogin(false)
        setShowOtpInput(false)
        setShowForgotPassword(false)
      }
    }
  }, [dispatch, location])

  // Timer for OTP countdown
  useEffect(() => {
    let interval
    if (showOtpInput && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [showOtpInput, otpTimer])

  // Store what action to perform once captcha token arrives
  const pendingActionRef = React.useRef(null)

  // Called by HCaptcha onVerify once challenge is solved
  const onCaptchaVerify = React.useCallback(async (token) => {
    setCaptchaToken(token)
    const action = pendingActionRef.current
    if (!action) return
    pendingActionRef.current = null

    setLoading(true)
    setError('')
    try {
      if (action === 'forgot') {
        const { error } = await resetPassword(email, token)
        if (error) throw error
        setError('Password reset link sent to your email.')
        setShowForgotPassword(false)
      } else if (action === 'signup') {
        // Show disclaimer instead of signing up immediately
        setPendingSignup({ email, password, userType, fullName })
        setShowDisclaimer(true)
        return
      } else {
        // login
        const { error } = await signIn(email, password, token)
        if (error) throw typeof error === 'string' ? new Error(error) : error
      }
    } catch (err) {
      setError(err.message || String(err))
    } finally {
      setCaptchaToken(null)
      captchaRef.current?.resetCaptcha()
      setIsSubmitting(false)
      setLoading(false)
    }
  }, [email, password, fullName, userType, resetPassword, signIn, setPendingSignup])

  const handleCaptchaError = React.useCallback((err) => {
    console.error('hCaptcha onError fired:', err)
    setCaptchaToken(null)
    setIsSubmitting(false)
    pendingActionRef.current = null
    setError('Captcha verification failed. Please try again.')
  }, [])

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    setError('')

    if (showOtpInput) {
      setLoading(true)
      try {
        const { error } = await verifyOtp(email, otp)
        if (error) throw error
      } catch (err) {
        setError(err.message || String(err))
      } finally {
        setLoading(false)
      }
      return
    }

    // Validate inputs before firing captcha challenge (avoids wasting captcha tokens)
    if (!showForgotPassword) {
      const validationResult = authSchema.safeParse({ email, password })
      if (!validationResult.success) {
        setError(validationResult.error.errors[0].message)
        return
      }
      if (!isLogin && !fullName.trim()) {
        setError('Please enter your full name')
        return
      }
    }

    // Trigger the invisible captcha — onCaptchaVerify will do the rest
    pendingActionRef.current = showForgotPassword ? 'forgot' : isLogin ? 'login' : 'signup'
    setIsSubmitting(true)
    
    if (window.location.hostname === 'localhost') {
      // Bypass captcha on localhost to allow automated testing
      setTimeout(() => onCaptchaVerify('local-bypass-token'), 100)
      return
    }

    captchaRef.current?.execute()
  }


  const handleResendOtp = async () => {
    setLoading(true)
    setError('')
    try {
      // For resend, we might just need email if endpoint supports it, but reusing signUp is common if idempotent
      // Actually /signup usually handles resend if user exists unverified.
      // But let's pass all data if needed, or if backend handles plain resend.
      // Assuming generic signUp handles it.
      const { error } = await signUp(email, password, userType, fullName)
      if (error) throw error

      setOtpTimer(60)
      setCanResend(false)
      setOtp('')
      setError('A new OTP has been sent to your email.')
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }


  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validate passwords
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long')
      setLoading(false)
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    console.log('Attempting to update password with token:', recoveryToken ? 'Present' : 'Missing')
    try {
      const { error } = await updatePassword(newPassword, recoveryToken)
      if (error) throw error

      setError('Password updated successfully! Redirecting to login...')
      setTimeout(() => {
        setShowResetPassword(false)
        setIsLogin(true)
        setNewPassword('')
        setConfirmPassword('')
        window.location.hash = '' // Clear hash
      }, 2000)
    } catch (error) {
      setError(error.message || error)
    } finally {
      setLoading(false)
    }
  }

  const handleDisclaimerAgree = async () => {
    setLoading(true)
    setError('')
    try {
      const { email, password, userType, fullName } = pendingSignup
      const consentMetadata = {
        terms_agreed: true,
        terms_agreed_at: new Date().toISOString(),
        terms_version: '1.0' // Matches the version in TermsPage
      }

      // Pass consentMetadata as the LAST argument to match the service signature
      const result = await signUp(email, password, userType, fullName, captchaToken, consentMetadata)

      if (result.error) throw typeof result.error === 'string' ? new Error(result.error) : result.error

      setShowDisclaimer(false)
      setShowOtpInput(true)
      setOtpTimer(60)
      setCanResend(false)

      // Check if this was an OTP resend for unconfirmed user
      if (result.message && result.message.includes('OTP resent')) {
        setError('We found your account but it wasn\'t verified. A new OTP has been sent to your email.')
      } else {
        setError('Please check your email for the OTP code.')
      }
    } catch (error) {
      setError(error.message || error)
      setShowDisclaimer(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-white font-display selection:bg-primary-100 selection:text-primary-900">
      {/* Visual Side (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-primary-900">
        {/* Animated Background Layers */}
        <div className="absolute inset-0 z-0">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-mesh" />
          <div className="absolute top-1/2 -right-24 w-80 h-80 bg-green-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-mesh [animation-delay:2s]" />
          <div className="absolute -bottom-24 left-1/2 w-64 h-64 bg-primary-700 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-mesh [animation-delay:4s]" />
        </div>

        {/* Branding Overlay */}
        <div className="relative z-10 flex flex-col justify-between p-16 w-full text-white">
          <div
            className="flex items-center gap-3 cursor-pointer group w-fit"
            onClick={() => navigate('/')}
          >
            <div className="h-12 w-12 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/20 shadow-2xl group-hover:scale-110 transition-transform duration-500">
              <Home className="h-6 w-6 text-white" />
            </div>
            <span className="text-3xl font-bold tracking-tight">RentPulse</span>
          </div>

          <div className="max-w-md">
            <h2 className="text-5xl font-bold mb-6 leading-[1.1] text-shadow-premium">
              Protect your wealth, <br />
              <span className="bg-gradient-to-r from-green-300 to-green-100 bg-clip-text text-transparent">simplify your growth.</span>
            </h2>
            <p className="text-xl text-primary-100/80 leading-relaxed font-light">
              Join the future of property management. Our intelligent platform connects landlords and tenants with trust and transparency.
            </p>
          </div>

          <div className="flex gap-8 text-sm font-medium text-primary-200/60 border-t border-white/10 pt-8">
            <Link to="/terms" target="_blank" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/privacy" target="_blank" className="hover:text-white transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 lg:px-16 bg-slate-50/50">
        <div className="w-full max-w-md space-y-10">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-10">
            <div
              onClick={() => navigate('/')}
              className="mx-auto h-20 w-20 bg-primary-gradient rounded-3xl flex items-center justify-center mb-6 cursor-pointer shadow-2xl shadow-green-900/20 active:scale-95 transition-all"
            >
              <Home className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">RentPulse</h1>
          </div>

          <div className="space-y-3">
            <h2 className="text-4xl font-bold text-gray-900 tracking-tight">
              {showResetPassword
                ? 'Create New Password'
                : showOtpInput
                  ? 'Verify Identity'
                  : (isLogin ? 'Welcome Back' : 'Create Account')}
            </h2>
            <p className="text-gray-500 text-lg">
              {showResetPassword
                ? 'Enter your new secure credentials.'
                : showOtpInput
                  ? 'We\'ve sent a secure code to your email.'
                  : (isLogin ? 'Enter your details to access your dashboard.' : 'Start your property management journey today.')}
            </p>
          </div>

          {/* Form UI */}
          <div className="space-y-8">
            {/* User Type Selection - Only for Signup */}
            {!isLogin && !showOtpInput && !showResetPassword && (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Account Type</p>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setUserType('landlord')}
                    className={`relative p-5 rounded-2xl border-2 transition-all duration-300 text-left group overflow-hidden ${userType === 'landlord'
                      ? 'border-primary-600 bg-primary-50/50 shadow-md shadow-primary-600/5'
                      : 'border-white bg-white hover:border-gray-200 shadow-sm'
                      }`}
                  >
                    <div className={`h-12 w-12 rounded-xl mb-4 flex items-center justify-center transition-colors ${userType === 'landlord' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'}`}>
                      <Building className="h-6 w-6" />
                    </div>
                    <div className="font-bold text-gray-900 leading-tight">Property Owner</div>
                    <div className="text-xs text-gray-400 mt-1">Manage unit portfolios</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserType('tenant')}
                    className={`relative p-5 rounded-2xl border-2 transition-all duration-300 text-left group overflow-hidden ${userType === 'tenant'
                      ? 'border-primary-600 bg-primary-50/50 shadow-md shadow-primary-600/5'
                      : 'border-white bg-white hover:border-gray-200 shadow-sm'
                      }`}
                  >
                    <div className={`h-12 w-12 rounded-xl mb-4 flex items-center justify-center transition-colors ${userType === 'tenant' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'}`}>
                      <User className="h-6 w-6" />
                    </div>
                    <div className="font-bold text-gray-900 leading-tight">Tenant Portal</div>
                    <div className="text-xs text-gray-400 mt-1">Access rental details</div>
                  </button>
                </div>
              </div>
            )}

            <form className="space-y-6" onSubmit={showResetPassword ? handleUpdatePassword : handleSubmit}>
              <div className="space-y-5">
                {showResetPassword ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-700 ml-1">New Password</label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-primary-600">
                          <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="block w-full pl-12 pr-12 py-4 bg-white border border-transparent rounded-2xl shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all text-gray-900 placeholder-gray-400"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-700 ml-1">Confirm New Password</label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 transition-colors group-focus-within:text-primary-600">
                          <Lock className="h-5 w-5" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="block w-full pl-12 py-4 bg-white border border-transparent rounded-2xl shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all text-gray-900 placeholder-gray-400"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                  </>
                ) : !showOtpInput ? (
                  <>
                    {!isLogin && (
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 ml-1">Full Name</label>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 transition-colors group-focus-within:text-primary-600">
                            <User className="h-5 w-5" />
                          </div>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="block w-full pl-12 py-4 bg-white border border-transparent rounded-2xl shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all text-gray-900 placeholder-gray-400"
                            placeholder="Alex Thompson"
                          />
                        </div>
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-700 ml-1">Email Address</label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 transition-colors group-focus-within:text-primary-600">
                          <Mail className="h-5 w-5" />
                        </div>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="block w-full pl-12 py-4 bg-white border border-transparent rounded-2xl shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all text-gray-900 placeholder-gray-400"
                          placeholder="alex@example.com"
                        />
                      </div>
                    </div>

                    {!showForgotPassword && (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center ml-1">
                          <label className="text-sm font-semibold text-gray-700">Password</label>
                          {isLogin && (
                            <button
                              type="button"
                              onClick={() => setShowForgotPassword(true)}
                              className="text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors"
                            >
                              Forgot?
                            </button>
                          )}
                        </div>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 transition-colors group-focus-within:text-primary-600">
                            <Lock className="h-5 w-5" />
                          </div>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="block w-full pl-12 pr-12 py-4 bg-white border border-transparent rounded-2xl shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all text-gray-900 placeholder-gray-400"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-6">
                    <div className="flex justify-center gap-2">
                      <div className="relative group w-full">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                          <Key className="h-5 w-5" />
                        </div>
                        <input
                          type="text"
                          required
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          className="block w-full pl-12 py-4 bg-white border border-transparent rounded-2xl shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all text-center text-2xl font-bold tracking-[0.5em] text-gray-900 placeholder-gray-200"
                          placeholder="000000"
                          maxLength="6"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Wait {otpTimer}s to resend</span>
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={!canResend || loading}
                        className="font-bold text-primary-600 hover:text-primary-700 disabled:text-gray-300 disabled:cursor-not-allowed"
                      >
                        Resend Code
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* hCaptcha Widget (Hidden but active) */}
              {!showResetPassword && (
                <HCaptcha
                  sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY || '10000000-ffff-ffff-ffff-000000000001'}
                  onLoad={() => setIsCaptchaLoaded(true)}
                  onVerify={onCaptchaVerify}
                  onExpire={() => { setCaptchaToken(null); setIsSubmitting(false); pendingActionRef.current = null; }}
                  onError={handleCaptchaError}
                  size="invisible"
                  ref={captchaRef}
                />
              )}

              {error && (
                <div className={`p-4 rounded-2xl flex items-start gap-3 border ${error.includes('sent') || error.includes('success') ? 'bg-primary-50 border-primary-100 text-primary-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
                  <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}

              <div className="space-y-4 pt-4">
                <button
                  type="submit"
                  disabled={loading || isSubmitting || (!isCaptchaLoaded && !showResetPassword)}
                  className="w-full flex justify-center items-center gap-2 py-4 px-6 border border-transparent text-lg font-bold rounded-2xl text-white bg-primary-gradient hover:shadow-2xl hover:shadow-green-900/40 hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-60 disabled:translate-y-0 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : !isCaptchaLoaded && !showResetPassword ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                      <span>Loading Security...</span>
                    </>
                  ) : showResetPassword ? (
                    'Set New Password'
                  ) : showOtpInput ? (
                    'Verify Identity'
                  ) : showForgotPassword ? (
                    'Send Reset Link'
                  ) : (
                    isLogin ? 'Sign In' : 'Create Account'
                  )}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (showForgotPassword) setShowForgotPassword(false);
                      else if (showOtpInput) setShowOtpInput(false);
                      else setIsLogin(!isLogin);
                      setError('');
                    }}
                    className="text-gray-500 hover:text-gray-900 font-medium transition-colors"
                  >
                    {showForgotPassword || showOtpInput
                      ? 'Back to Login'
                      : (isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Modern Disclaimer Modal */}
      {showDisclaimer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-primary-900/60 backdrop-blur-md">
          <div className="bg-white rounded-[2rem] shadow-2xl max-w-lg w-full overflow-hidden animate-slide-up">
            <div className="bg-primary-50 p-10 text-center relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary-200/50 rounded-full blur-3xl" />
              <div className="relative z-10 mx-auto h-20 w-20 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-6">
                <Shield className="h-10 w-10 text-primary-600" />
              </div>
              <h3 className="relative z-10 text-2xl font-bold text-gray-900">One final step</h3>
              <p className="relative z-10 text-gray-500 mt-2">Please review our secure platform terms.</p>
            </div>

            <div className="p-10 space-y-6">
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>By continuing, you agree to our <Link to="/terms" target="_blank" className="font-bold text-primary-600 hover:underline">Terms of Service</Link> and recognize our <Link to="/privacy" target="_blank" className="font-bold text-primary-600 hover:underline">Commitment to Privacy</Link>.</p>
                <p>We use end-to-end encryption to protect your sensitive property data and payment information.</p>
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <button
                  onClick={handleDisclaimerAgree}
                  className="w-full py-4 bg-primary-gradient text-white font-bold rounded-2xl hover:shadow-xl hover:shadow-green-900/20 active:scale-95 transition-all"
                >
                  I Understand & Agree
                </button>
                <button
                  onClick={() => setShowDisclaimer(false)}
                  className="w-full py-4 text-gray-400 font-medium hover:text-gray-600 transition-colors"
                >
                  Cancel Registration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AuthForm