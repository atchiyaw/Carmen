import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import RequestRoomForm from '@/components/forms/RequestRoomForm'
import connectDB from '@/lib/mongodb'
import RoomRequest from '@/models/RoomRequest'
import Room from '@/models/Room'
import Office from '@/models/Office'

async function getRequest(id: string, userId: string) {
  await connectDB()
  const request = await RoomRequest.findById(id)
    .populate('roomId', 'name officeId')
    .populate({
      path: 'roomId',
      populate: {
        path: 'officeId',
        select: 'name',
      },
    })

  if (!request || request.userId.toString() !== userId || request.status !== 'pending') {
    return null
  }

  return JSON.parse(JSON.stringify(request))
}

async function getRooms() {
  await connectDB()
  const rooms = await Room.find()
    .populate('officeId', 'name')
    .sort({ name: 1 })
  return JSON.parse(JSON.stringify(rooms))
}

async function getOffices() {
  await connectDB()
  const offices = await Office.find().sort({ name: 1 })
  return JSON.parse(JSON.stringify(offices))
}

export default async function EditRequestPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const request = await getRequest(params.id, session.user.id)

  if (!request) {
    redirect('/dashboard/requests')
  }

  const rooms = await getRooms()
  const offices = await getOffices()

  const initialData = {
    roomId: request.roomId._id,
    startDateTime: new Date(request.startDateTime).toISOString().slice(0, 16),
    endDateTime: new Date(request.endDateTime).toISOString().slice(0, 16),
    purpose: request.purpose,
    attendees: request.attendees,
    recurringPattern: request.recurringPattern,
  }

  return (
    <div className="px-4 py-6 sm:px-0 max-w-3xl">
      <RequestRoomForm
        rooms={rooms}
        offices={offices}
        initialData={initialData}
        mode="edit"
        requestId={params.id}
      />
    </div>
  )
}


