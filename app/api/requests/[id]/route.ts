import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import RoomRequest from '@/models/RoomRequest'
import Room from '@/models/Room'
import Office from '@/models/Office'
import User from '@/models/User'
import Notification from '@/models/Notification'
import { sendRequestStatusEmail } from '@/lib/email'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const request = await RoomRequest.findById(params.id)
      .populate('userId', 'name email')
      .populate('roomId', 'name officeId capacity amenities')
      .populate('approvedBy', 'name')
      .populate({
        path: 'roomId',
        populate: {
          path: 'officeId',
          select: 'name',
        },
      })

    if (!request) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }

    // Check permissions
    if (session.user.role === 'user' && request.userId.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (session.user.role === 'office_admin') {
      const room = await Room.findById(request.roomId)
      if (room) {
        const office = await Office.findById(room.officeId)
        if (!office || office.adminId.toString() !== session.user.id) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
        }
      }
    }

    return NextResponse.json({ request })
  } catch (error: any) {
    console.error('Error fetching request:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { status, startDateTime, endDateTime, purpose, attendees } = await request.json()

    await connectDB()

    const roomRequest = await RoomRequest.findById(params.id)

    if (!roomRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }

    // Users can only update their own pending requests
    if (session.user.role === 'user') {
      if (roomRequest.userId.toString() !== session.user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }

      if (roomRequest.status !== 'pending') {
        return NextResponse.json(
          { error: 'Can only edit pending requests' },
          { status: 400 }
        )
      }

      // Update request details
      if (startDateTime) roomRequest.startDateTime = new Date(startDateTime)
      if (endDateTime) roomRequest.endDateTime = new Date(endDateTime)
      if (purpose) roomRequest.purpose = purpose
      if (attendees) roomRequest.attendees = attendees

      await roomRequest.save()
    } else if (session.user.role === 'office_admin' || session.user.role === 'admin') {
      // Office admins and admins can approve/deny
      if (status && ['approved', 'denied'].includes(status)) {
        // Verify permission for office_admin
        if (session.user.role === 'office_admin') {
          const room = await Room.findById(roomRequest.roomId)
          if (room) {
            const office = await Office.findById(room.officeId)
            if (!office || office.adminId.toString() !== session.user.id) {
              return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
            }
          }
        }

        roomRequest.status = status
        roomRequest.approvedBy = session.user.id
        roomRequest.approvedAt = new Date()

        await roomRequest.save()

        // Get user to send notification
        const user = await User.findById(roomRequest.userId)
        const room = await Room.findById(roomRequest.roomId)

        if (user && room) {
          // Create notification
          await Notification.create({
            userId: user._id,
            type: status === 'approved' ? 'request_approved' : 'request_denied',
            message: `Your room request for ${room.name} has been ${status}`,
            relatedRequestId: roomRequest._id,
          })

          // Send email
          await sendRequestStatusEmail(
            user.email,
            user.name,
            room.name,
            status as 'approved' | 'denied',
            roomRequest.startDateTime,
            roomRequest.endDateTime
          )
        }
      }
    }

    const updatedRequest = await RoomRequest.findById(params.id)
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

    return NextResponse.json({ request: updatedRequest })
  } catch (error: any) {
    console.error('Error updating request:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const roomRequest = await RoomRequest.findById(params.id)

    if (!roomRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }

    // Users can only cancel their own requests
    if (session.user.role === 'user') {
      if (roomRequest.userId.toString() !== session.user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }

      // Update status to cancelled instead of deleting
      roomRequest.status = 'cancelled'
      await roomRequest.save()
    } else {
      // Admins can delete
      if (session.user.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }

      await RoomRequest.findByIdAndDelete(params.id)
    }

    return NextResponse.json({ message: 'Request cancelled/deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting request:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}


