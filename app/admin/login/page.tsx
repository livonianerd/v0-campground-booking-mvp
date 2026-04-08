import { AdminLogin } from '@/components/admin-login'

export const metadata = {
  title: 'Admin Login - Tall Pines Campground',
  description: 'Admin access',
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <AdminLogin />
    </div>
  )
}
