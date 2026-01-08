import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import OfficesPageClient from './OfficesPageClient'
import connectDB from '@/lib/mongodb'
import Office from '@/models/Office'
import User from '@/models/User'

async function getOffices() {
  await connectDB()
  const offices = await Office.find().populate('adminId', 'name email').sort({ createdAt: -1 })
  return JSON.parse(JSON.stringify(offices))
}

async function getUsers() {
  await connectDB()
  const users = await User.find().select('_id name email role').sort({ name: 1 })
  return JSON.parse(JSON.stringify(users))
}

export default async function OfficesPage() {
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'admin') {
    redirect('/dashboard')
  }

  const offices = await getOffices()
  const users = await getUsers()

  return <OfficesPageClient initialOffices={offices} users={users} />
}


