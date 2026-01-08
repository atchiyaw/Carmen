import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import connectDB from '@/lib/mongodb'
import RoomRequest from '@/models/RoomRequest'
import Room from '@/models/Room'
import Office from '@/models/Office'

async function getDashboardStats(userId: string, role: string) {
  await connectDB()

  if (role === 'admin') {
    const [totalRequests, pendingRequests, totalRooms, totalOffices] = await Promise.all([
      RoomRequest.countDocuments(),
      RoomRequest.countDocuments({ status: 'pending' }),
      Room.countDocuments(),
      Office.countDocuments(),
    ])

    return {
      totalRequests,
      pendingRequests,
      totalRooms,
      totalOffices,
    }
  } else if (role === 'office_admin') {
    // Get offices managed by this user
    const offices = await Office.find({ adminId: userId }).select('_id')
    const officeIds = offices.map((o) => o._id)

    // Get rooms in those offices
    const rooms = await Room.find({ officeId: { $in: officeIds } }).select('_id')
    const roomIds = rooms.map((r) => r._id)

    const [totalRequests, pendingRequests] = await Promise.all([
      RoomRequest.countDocuments({ roomId: { $in: roomIds } }),
      RoomRequest.countDocuments({ roomId: { $in: roomIds }, status: 'pending' }),
    ])

    return {
      totalRequests,
      pendingRequests,
      totalRooms: rooms.length,
      totalOffices: offices.length,
    }
  } else {
    // Regular user
    const [myRequests, pendingRequests] = await Promise.all([
      RoomRequest.countDocuments({ userId }),
      RoomRequest.countDocuments({ userId, status: 'pending' }),
    ])

    return {
      myRequests,
      pendingRequests,
    }
  }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    return null
  }

  const stats = await getDashboardStats(session.user.id, session.user.role)

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Welcome back, {session.user.name}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {session.user.role === 'admin' && (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalRequests}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingRequests}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalRooms}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Offices</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalOffices}</div>
              </CardContent>
            </Card>
          </>
        )}

        {session.user.role === 'office_admin' && (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalRequests}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingRequests}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Managed Rooms</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalRooms}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Offices</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalOffices}</div>
              </CardContent>
            </Card>
          </>
        )}

        {session.user.role === 'user' && (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.myRequests}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingRequests}</div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/dashboard/requests/new">
              <Button className="w-full" variant="outline">
                Request a Room
              </Button>
            </Link>
            <Link href="/dashboard/calendar">
              <Button className="w-full" variant="outline">
                View Calendar
              </Button>
            </Link>
            {session.user.role === 'admin' && (
              <Link href="/dashboard/admin/offices">
                <Button className="w-full" variant="outline">
                  Manage Offices
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


