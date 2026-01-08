import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Office from '@/models/Office'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const office = await Office.findById(params.id).populate('adminId', 'name email')

    if (!office) {
      return NextResponse.json({ error: 'Office not found' }, { status: 404 })
    }

    return NextResponse.json({ office })
  } catch (error: any) {
    console.error('Error fetching office:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, description, adminId } = await request.json()

    await connectDB()

    const office = await Office.findByIdAndUpdate(
      params.id,
      { name, description, adminId },
      { new: true, runValidators: true }
    ).populate('adminId', 'name email')

    if (!office) {
      return NextResponse.json({ error: 'Office not found' }, { status: 404 })
    }

    return NextResponse.json({ office })
  } catch (error: any) {
    console.error('Error updating office:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const office = await Office.findByIdAndDelete(params.id)

    if (!office) {
      return NextResponse.json({ error: 'Office not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Office deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting office:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}


