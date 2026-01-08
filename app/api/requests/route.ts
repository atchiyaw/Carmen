import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import RoomRequest from '@/models/RoomRequest'
import Room from '@/models/Room'
import Office from '@/models/Office'
import User from '@/models/User'
import Notification from '@/models/Notification'
import { sendRequestNotificationEmail, sendRequestStatusEmail } from '@/lib/email'

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const roomId = searchParams.get('roomId')

    await connectDB()

    let query: any = {}

    if (session.user.role === 'user') {
      query.userId = session.user.id
    } else if (session.user.role === 'office_admin') {
      // Get rooms managed by this office admin
      const offices = await Office.find({ adminId: session.user.id }).select('_id')
      const officeIds = offices.map((o) => o._id)
      const rooms = await Room.find({ officeId: { $in: officeIds } }).select('_id')
      const roomIds = rooms.map((r) => r._id)
      query.roomId = { $in: roomIds }
    }

    if (status) {
      query.status = status
    }

    if (roomId) {
      query.roomId = roomId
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

    return NextResponse.json({ requests })
  } catch (error: any) {
    console.error('Error fetching requests:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      roomId,
      startDateTime,
      endDateTime,
      purpose,
      attendees,
      recurringPattern,
    } = await request.json()

    if (!roomId || !startDateTime || !endDateTime || !purpose) {
      return NextResponse.json(
        { error: 'Room, start time, end time, and purpose are required' },
        { status: 400 }
      )
    }

    await connectDB()

    // Check for conflicts
    const conflictingRequests = await RoomRequest.find({
      roomId,
      status: { $in: ['pending', 'approved'] },
      $or: [
        {
          startDateTime: { $lt: new Date(endDateTime) },
          endDateTime: { $gt: new Date(startDateTime) },
        },
      ],
    })

    if (conflictingRequests.length > 0) {
      return NextResponse.json(
        { error: 'Room is already booked for this time period' },
        { status: 400 }
      )
    }

    const roomRequest = await RoomRequest.create({
      userId: session.user.id,
      roomId,
      startDateTime: new Date(startDateTime),
      endDateTime: new Date(endDateTime),
      purpose,
      attendees,
      recurringPattern,
      status: 'pending',
    })

    const populatedRequest = await RoomRequest.findById(roomRequest._id)
      .populate('userId', 'name email')
      .populate({
        path: 'roomId',
        populate: {
          path: 'officeId',
          select: 'name adminId',
        },
      })

    // Get office admin
    const room = await Room.findById(roomId).populate('officeId')
    if (room && (room.officeId as any).adminId) {
      const officeAdmin = await User.findById((room.officeId as any).adminId)

      if (officeAdmin) {
        // Create notification
        await Notification.create({
          userId: officeAdmin._id,
          type: 'request_received',
          message: `New room request for ${(room as any).name} by ${session.user.name}`,
          relatedRequestId: roomRequest._id,
        })

        // Send email notification
        await sendRequestNotificationEmail(
          officeAdmin.email,
          session.user.name || 'User',
          (room as any).name,
          new Date(startDateTime),
          new Date(endDateTime),
          purpose
        )
      }
    }

    return NextResponse.json({ request: populatedRequest }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating request:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}


