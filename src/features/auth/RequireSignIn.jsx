import { Outlet } from 'react-router'
import TaskPage from '../../components/layout/TaskPage.jsx'
import { useAuth } from './AuthContext.js'
import AccountBar from './AccountBar.jsx'
import SignInForm from './SignInForm.jsx'

/** Wraps routes that need an account. The database enforces the same rules. */
export default function RequireSignIn({ staffOnly = false }) {
  const { user, isLoading } = useAuth()

  if (isLoading) return <TaskPage title="Loading…" />

  if (!user) {
    return (
      <TaskPage title={staffOnly ? 'Staff sign in' : 'Sign in to see your bookings'}>
        <SignInForm />
      </TaskPage>
    )
  }

  if (staffOnly && !user.isStaff) {
    return (
      <TaskPage title="This page is for clinic staff" intro="Your account does not have staff access.">
        <AccountBar />
      </TaskPage>
    )
  }

  return <Outlet />
}
