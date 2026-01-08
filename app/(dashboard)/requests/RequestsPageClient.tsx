'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'
import { CheckCircle2, XCircle, Clock, X } from 'lucide-react'

interface RoomRequest {
  _id: string
  userId: {
    _id: string
    name: string
    email: string
  }
  roomId: {
    _id: string
    name: string
    officeId: {
      name: string
    }
  }
  startDateTime: string
  endDateTime: string
  purpose: string
  attendees?: number
  status: 'pending' | 'approved' | 'denied' | 'cancelled'
  approvedBy?: {
    name: string
  }
  approvedAt?: string
}

interface RequestsPageClientProps {
  initialRequests: RoomRequest[]
  userRole: string
}

export default function RequestsPageClient({ initialRequests, userRole }: RequestsPageClientProps) {
  const [requests, setRequests] = useState<RoomRequest[]>(initialRequests)
  const [filter, setFilter] = useState<string>('all')
  const router = useRouter()

  const filteredRequests = requests.filter((req) => {
    if (filter === 'all') return true
    return req.status === filter
  })

  const handleApprove = async (id: string) => {
    try {
      const response = await fetch(`/api/requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      })

      if (!response.ok) throw new Error('Failed to approve request')

      const data = await response.json()
      setRequests(requests.map((r) => (r._id === id ? data.request : r)))
      router.refresh()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDeny = async (id: string) => {
    if (!confirm('Are you sure you want to deny this request?')) return

    try {
      const response = await fetch(`/api/requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'denied' }),
      })

      if (!response.ok) throw new Error('Failed to deny request')

      const data = await response.json()
      setRequests(requests.map((r) => (r._id === id ? data.request : r)))
      router.refresh()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this request?')) return

    try {
      const response = await fetch(`/api/requests/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to cancel request')

      setRequests(requests.filter((r) => r._id !== id))
      router.refresh()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500">Approved</Badge>
      case 'denied':
        return <Badge className="bg-red-500">Denied</Badge>
      case 'cancelled':
        return <Badge variant="outline">Cancelled</Badge>
      default:
        return <Badge className="bg-yellow-500">Pending</Badge>
    }
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {userRole === 'user' ? 'My Requests' : 'Room Requests'}
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            {userRole === 'user'
              ? 'View and manage your room requests'
              : 'Review and approve room requests'}
          </p>
        </div>
        {userRole === 'user' && (
          <Button onClick={() => router.push('/dashboard/requests/new')}>
            Request a Room
          </Button>
        )}
      </div>

      <div className="flex gap-2 mb-6">
        {['all', 'pending', 'approved', 'denied', 'cancelled'].map((status) => (
          <Button
            key={status}
            variant={filter === status ? 'default' : 'outline'}
            onClick={() => setFilter(status)}
            size="sm"
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No requests found
            </CardContent>
          </Card>
        ) : (
          filteredRequests.map((request) => (
            <Card key={request._id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{request.roomId.name}</CardTitle>
                    <CardDescription>
                      {request.roomId.officeId.name} • {formatDateTime(request.startDateTime)} -{' '}
                      {formatDateTime(request.endDateTime)}
                    </CardDescription>
                  </div>
                  {getStatusBadge(request.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>Purpose:</strong> {request.purpose}
                  </p>
                  {request.attendees && (
                    <p className="text-sm">
                      <strong>Attendees:</strong> {request.attendees}
                    </p>
                  )}
                  {userRole !== 'user' && (
                    <p className="text-sm">
                      <strong>Requested by:</strong> {request.userId.name} ({request.userId.email})
                    </p>
                  )}
                  {request.status === 'approved' && request.approvedBy && (
                    <p className="text-sm text-green-600">
                      Approved by {request.approvedBy.name}
                      {request.approvedAt && ` on ${formatDateTime(request.approvedAt)}`}
                    </p>
                  )}
                  {request.status === 'pending' && (userRole === 'admin' || userRole === 'office_admin') && (
                    <div className="flex gap-2 mt-4">
                      <Button size="sm" onClick={() => handleApprove(request._id)}>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Approve
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeny(request._id)}>
                        <XCircle className="mr-2 h-4 w-4" />
                        Deny
                      </Button>
                    </div>
                  )}
                  {request.status === 'pending' && userRole === 'user' && (
                    <div className="flex gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/dashboard/requests/${request._id}/edit`)}
                      >
                        Edit
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleCancel(request._id)}>
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}


