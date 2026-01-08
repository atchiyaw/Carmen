import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Room from '@/models/Room'
import Office from '@/models/Office'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const room = await Room.findById(params.id).populate('officeId', 'name description')

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    return NextResponse.json({ room })
  } catch (error: any) {
    console.error('Error fetching room:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user.role !== 'admin' && session.user.role !== 'office_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, officeId, capacity, amenities, description } = await request.json()

    await connectDB()

    const room = await Room.findById(params.id)
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    // Check permission
    if (session.user.role === 'office_admin') {
      const office = await Office.findById(room.officeId)
      if (!office || office.adminId.toString() !== session.user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      params.id,
      { name, officeId, capacity, amenities, description },
      { new: true, runValidators: true }
    ).populate('officeId', 'name')

    return NextResponse.json({ room: updatedRoom })
  } catch (error: any) {
    console.error('Error updating room:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user.role !== 'admin' && session.user.role !== 'office_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const room = await Room.findById(params.id)
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 })
    }

    // Check permission
    if (session.user.role === 'office_admin') {
      const office = await Office.findById(room.officeId)
      if (!office || office.adminId.toString() !== session.user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }
    }

    await Room.findByIdAndDelete(params.id)

    return NextResponse.json({ message: 'Room deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting room:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}


