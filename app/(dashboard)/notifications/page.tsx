import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import NotificationsPageClient from './NotificationsPageClient'
import connectDB from '@/lib/mongodb'
import Notification from '@/models/Notification'

async function getNotifications(userId: string) {
  await connectDB()
  const notifications = await Notification.find({ userId })
    .populate('relatedRequestId')
    .sort({ createdAt: -1 })
    .limit(100)

  const unreadCount = await Notification.countDocuments({ userId, read: false })

  return {
    notifications: JSON.parse(JSON.stringify(notifications)),
    unreadCount,
  }
}

export default async function NotificationsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const { notifications, unreadCount } = await getNotifications(session.user.id)

  return <NotificationsPageClient initialNotifications={notifications} initialUnreadCount={unreadCount} />
}


