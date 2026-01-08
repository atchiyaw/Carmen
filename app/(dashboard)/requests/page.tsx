import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import RequestsPageClient from './RequestsPageClient'
import connectDB from '@/lib/mongodb'
import RoomRequest from '@/models/RoomRequest'
import Room from '@/models/Room'
import Office from '@/models/Office'

async function getRequests(userId: string, role: string) {
  await connectDB()

  let query: any = {}

  if (role === 'user') {
    query.userId = userId
  } else if (role === 'office_admin') {
    const offices = await Office.find({ adminId: userId }).select('_id')
    const officeIds = offices.map((o) => o._id)
    const rooms = await Room.find({ officeId: { $in: officeIds } }).select('_id')
    const roomIds = rooms.map((r) => r._id)
    query.roomId = { $in: roomIds }
  }

  const requests = await RoomRequest.find(query)
    .populate('userId', 'name email')
    .populate('roomId', 'name officeId')
    .populate('approvedBy', 'name')
    .populate({
      path: 'roomId',
      populate: {
        path: 'officeId',
        select: 'name',
      },
    })
    .sort({ createdAt: -1 })
    .limit(100)

  return JSON.parse(JSON.stringify(requests))
}

export default async function RequestsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const requests = await getRequests(session.user.id, session.user.role)

  return <RequestsPageClient initialRequests={requests} userRole={session.user.role} />
}


