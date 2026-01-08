import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Office from '@/models/Office'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    let offices
    if (session.user.role === 'admin') {
      offices = await Office.find().populate('adminId', 'name email').sort({ createdAt: -1 })
    } else if (session.user.role === 'office_admin') {
      offices = await Office.find({ adminId: session.user.id })
        .populate('adminId', 'name email')
        .sort({ createdAt: -1 })
    } else {
      offices = await Office.find().populate('adminId', 'name email').sort({ createdAt: -1 })
    }

    return NextResponse.json({ offices })
  } catch (error: any) {
    console.error('Error fetching offices:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, description, adminId } = await request.json()

    if (!name || !adminId) {
      return NextResponse.json({ error: 'Name and admin ID are required' }, { status: 400 })
    }

    await connectDB()

    const office = await Office.create({
      name,
      description,
      adminId,
    })

    const populatedOffice = await Office.findById(office._id).populate('adminId', 'name email')

    return NextResponse.json({ office: populatedOffice }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating office:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}


