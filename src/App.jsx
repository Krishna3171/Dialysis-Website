import { BrowserRouter, Route, Routes } from 'react-router'
import PageLayout from './components/layout/PageLayout.jsx'
import AuthProvider from './features/auth/AuthProvider.jsx'
import RequireSignIn from './features/auth/RequireSignIn.jsx'
import SettingsProvider from './features/settings/SettingsProvider.jsx'
import BookingPage from './pages/booking/BookingPage.jsx'
import ClinicBookingsPage from './pages/clinic/bookings/ClinicBookingsPage.jsx'
import ClinicSettingsPage from './pages/clinic/settings/ClinicSettingsPage.jsx'
import HomePage from './pages/home/HomePage.jsx'
import BookingDetailsPage from './pages/manage/BookingDetailsPage.jsx'
import MyBookingsPage from './pages/manage/MyBookingsPage.jsx'
import ReschedulePage from './pages/manage/ReschedulePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PageLayout />}>
              <Route index element={<HomePage />} />
              <Route path="book" element={<BookingPage />} />
              <Route path="my-bookings" element={<RequireSignIn />}>
                <Route index element={<MyBookingsPage />} />
                <Route path=":reference" element={<BookingDetailsPage />} />
                <Route path=":reference/reschedule" element={<ReschedulePage />} />
              </Route>
              <Route path="clinic" element={<RequireSignIn staffOnly />}>
                <Route index element={<ClinicBookingsPage />} />
                <Route path="settings" element={<ClinicSettingsPage />} />
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SettingsProvider>
    </AuthProvider>
  )
}
