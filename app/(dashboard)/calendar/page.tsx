import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import CalendarPageClient from './CalendarPageClient'
import connectDB from '@/lib/mongodb'
import RoomRequest from '@/models/RoomRequest'
import Room from '@/models/Room'
import Office from '@/models/Office'

async function getCalendarEvents(userId: string, role: string) {
  await connectDB()

  let query: any = {
    status: 'approved',
  }

  // Office admins see their office's rooms, regular users see all
  if (role === 'office_admin') {
    const offices = await Office.find({ adminId: userId }).select('_id')
    const officeIds = offices.map((o) => o._id)
    const rooms = await Room.find({ officeId: { $in: officeIds } }).select('_id')
    const roomIds = rooms.map((r) => r._id)
    query.roomId = { $in: roomIds }
  }

  const requests = await RoomRequest.find(query)
    .populate('userId', 'name email')
    .populate({
      path: 'roomId',
      populate: {
        path: 'officeId',
        select: 'name',
      },
    })
    .sort({ startDateTime: 1 })

  const events = requests.map((req: any) => ({
    id: req._id.toString(),
    title: `${req.roomId.name} - ${req.userId.name}`,
    start: req.startDateTime,
    end: req.endDateTime,
    extendedProps: {
      roomName: req.roomId.name,
      officeName: req.roomId.officeId.name,
      purpose: req.purpose,
      status: req.status,
      requesterName: req.userId.name,
      requesterEmail: req.userId.email,
      attendees: req.attendees,
    },
  }))

  return JSON.parse(JSON.stringify(events))
}

export default async function CalendarPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const events = await getCalendarEvents(session.user.id, session.user.role)

  return <CalendarPageClient events={events} />
}


