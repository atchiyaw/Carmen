'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bell } from 'lucide-react'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { data: session } = useSession()
  const pathname = usePathname()

  const isActive = (path: string) => pathname === path || pathname?.startsWith(path + '/')

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', roles: ['admin', 'office_admin', 'user'] },
    { name: 'Calendar', href: '/dashboard/calendar', roles: ['admin', 'office_admin', 'user'] },
    { name: 'My Requests', href: '/dashboard/requests', roles: ['admin', 'office_admin', 'user'] },
    { name: 'Notifications', href: '/dashboard/notifications', roles: ['admin', 'office_admin', 'user'] },
    { name: 'Offices', href: '/dashboard/admin/offices', roles: ['admin'] },
    { name: 'Rooms', href: '/dashboard/admin/rooms', roles: ['admin'] },
  ]

  const filteredNavigation = navigation.filter(
    (item) => session?.user?.role && item.roles.includes(session.user.role)
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/dashboard" className="text-xl font-bold text-gray-900">
                  Caleb - Open Calendar
                </Link>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {filteredNavigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      isActive(item.href)
                        ? 'border-primary text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {session?.user && (
                <>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{session.user.role.replace('_', ' ')}</Badge>
                    <span className="text-sm text-gray-700">{session.user.name}</span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => signOut({ callbackUrl: '/' })}>
                    Sign Out
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}

