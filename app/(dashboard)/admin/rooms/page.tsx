import { getServerSession } from 'next/auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import RoomsPageClient from './RoomsPageClient'
import connectDB from '@/lib/mongodb'
import Room from '@/models/Room'
import Office from '@/models/Office'

async function getRooms() {
  await connectDB()
  const rooms = await Room.find()
    .populate('officeId', 'name')
    .sort({ createdAt: -1 })
  return JSON.parse(JSON.stringify(rooms))
}

async function getOffices() {
  await connectDB()
  const offices = await Office.find().sort({ name: 1 })
  return JSON.parse(JSON.stringify(offices))
}

export default async function RoomsPage() {
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'admin') {
    redirect('/dashboard')
  }

  const rooms = await getRooms()
  const offices = await getOffices()

  return <RoomsPageClient initialRooms={rooms} offices={offices} />
}


