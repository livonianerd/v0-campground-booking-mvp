import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { AdminDashboard } from '@/components/admin-dashboard'

export const metadata = {
  title: 'Admin Dashboard - Tall Pines Campground',
  description: 'Manage reservations and campsites',
}

export default async function AdminPage() {
  const cookieStore = await cookies()
  const authenticated = cookieStore.get('admin-auth')?.value === 'true'

  if (!authenticated) {
    redirect('/admin/login')
  }

  return <AdminDashboard />
}
