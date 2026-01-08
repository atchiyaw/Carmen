import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import RequestRoomForm from '@/components/forms/RequestRoomForm'
import connectDB from '@/lib/mongodb'
import Room from '@/models/Room'
import Office from '@/models/Office'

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

export default async function NewRequestPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const rooms = await getRooms()
  const offices = await getOffices()

  return (
    <div className="px-4 py-6 sm:px-0 max-w-3xl">
      <RequestRoomForm rooms={rooms} offices={offices} />
    </div>
  )
}


