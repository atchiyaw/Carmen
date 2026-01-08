import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Room from '@/models/Room'
import Office from '@/models/Office'

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const officeId = searchParams.get('officeId')

    await connectDB()

    let query: any = {}
    if (officeId) {
      query.officeId = officeId
    }

    // If office_admin, only show rooms from their offices
    if (session.user.role === 'office_admin') {
      const offices = await Office.find({ adminId: session.user.id }).select('_id')
      const officeIds = offices.map((o) => o._id)
      query.officeId = { $in: officeIds }
    }

    const rooms = await Room.find(query)
      .populate('officeId', 'name')
      .sort({ createdAt: -1 })

    return NextResponse.json({ rooms })
  } catch (error: any) {
    console.error('Error fetching rooms:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user.role !== 'admin' && session.user.role !== 'office_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, officeId, capacity, amenities, description } = await request.json()

    if (!name || !officeId) {
      return NextResponse.json({ error: 'Name and office ID are required' }, { status: 400 })
    }

    await connectDB()

    // Verify office exists and user has permission
    const office = await Office.findById(officeId)
    if (!office) {
      return NextResponse.json({ error: 'Office not found' }, { status: 404 })
    }

    if (session.user.role === 'office_admin' && office.adminId.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const room = await Room.create({
      name,
      officeId,
      capacity,
      amenities,
      description,
    })

    const populatedRoom = await Room.findById(room._id).populate('officeId', 'name')

    return NextResponse.json({ room: populatedRoom }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating room:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}


