'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Room {
  _id: string
  name: string
  officeId: {
    _id: string
    name: string
  }
  capacity?: number
  amenities?: string[]
  description?: string
}

interface Office {
  _id: string
  name: string
}

interface RequestRoomFormProps {
  offices?: Office[]
  rooms?: Room[]
  initialData?: {
    roomId?: string
    startDateTime?: string
    endDateTime?: string
    purpose?: string
    attendees?: number
    recurringPattern?: {
      frequency: 'daily' | 'weekly' | 'monthly'
      endDate?: string
      occurrences?: number
    }
  }
  mode?: 'create' | 'edit'
  requestId?: string
}

export default function RequestRoomForm({
  offices = [],
  rooms = [],
  initialData,
  mode = 'create',
  requestId,
}: RequestRoomFormProps) {
  const router = useRouter()
  const [selectedOfficeId, setSelectedOfficeId] = useState<string>(initialData?.roomId || '')
  const [availableRooms, setAvailableRooms] = useState<Room[]>(rooms)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    roomId: initialData?.roomId || '',
    startDateTime: initialData?.startDateTime || '',
    endDateTime: initialData?.endDateTime || '',
    purpose: initialData?.purpose || '',
    attendees: initialData?.attendees?.toString() || '',
    isRecurring: initialData?.recurringPattern ? true : false,
    recurringFrequency: initialData?.recurringPattern?.frequency || 'weekly',
    recurringEndDate: initialData?.recurringPattern?.endDate || '',
    recurringOccurrences: initialData?.recurringPattern?.occurrences?.toString() || '',
  })

  useEffect(() => {
    if (selectedOfficeId) {
      const filtered = rooms.filter(
        (room) => room.officeId._id === selectedOfficeId || room.officeId._id === selectedOfficeId
      )
      setAvailableRooms(filtered)
    } else {
      setAvailableRooms(rooms)
    }
  }, [selectedOfficeId, rooms])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const recurringPattern = formData.isRecurring
        ? {
            frequency: formData.recurringFrequency as 'daily' | 'weekly' | 'monthly',
            endDate: formData.recurringEndDate || undefined,
            occurrences: formData.recurringOccurrences
              ? parseInt(formData.recurringOccurrences)
              : undefined,
          }
        : undefined

      const payload = {
        roomId: formData.roomId,
        startDateTime: new Date(formData.startDateTime).toISOString(),
        endDateTime: new Date(formData.endDateTime).toISOString(),
        purpose: formData.purpose,
        attendees: formData.attendees ? parseInt(formData.attendees) : undefined,
        recurringPattern,
      }

      const url = mode === 'edit' ? `/api/requests/${requestId}` : '/api/requests'
      const method = mode === 'edit' ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save request')
      }

      router.push('/dashboard/requests')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === 'edit' ? 'Edit Room Request' : 'Request a Room'}</CardTitle>
        <CardDescription>
          Fill in the details below to request a room for your event
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
              {error}
            </div>
          )}

          {offices.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="officeId">Office (optional filter)</Label>
              <Select
                id="officeId"
                value={selectedOfficeId}
                onChange={(e) => {
                  setSelectedOfficeId(e.target.value)
                  setFormData({ ...formData, roomId: '' })
                }}
              >
                <option value="">All Offices</option>
                {offices.map((office) => (
                  <option key={office._id} value={office._id}>
                    {office.name}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="roomId">Room *</Label>
            <Select
              id="roomId"
              value={formData.roomId}
              onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
              required
            >
              <option value="">Select a room</option>
              {availableRooms.map((room) => (
                <option key={room._id} value={room._id}>
                  {room.name} ({room.officeId.name})
                  {room.capacity && ` - Capacity: ${room.capacity}`}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDateTime">Start Date & Time *</Label>
              <Input
                id="startDateTime"
                type="datetime-local"
                value={formData.startDateTime}
                onChange={(e) => setFormData({ ...formData, startDateTime: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDateTime">End Date & Time *</Label>
              <Input
                id="endDateTime"
                type="datetime-local"
                value={formData.endDateTime}
                onChange={(e) => setFormData({ ...formData, endDateTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose *</Label>
            <Textarea
              id="purpose"
              value={formData.purpose}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              required
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="attendees">Expected Attendees</Label>
            <Input
              id="attendees"
              type="number"
              min="1"
              value={formData.attendees}
              onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
            />
          </div>

          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isRecurring"
                checked={formData.isRecurring}
                onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                className="rounded"
              />
              <Label htmlFor="isRecurring">This is a recurring request</Label>
            </div>

            {formData.isRecurring && (
              <div className="space-y-4 pl-6 border-l-2">
                <div className="space-y-2">
                  <Label htmlFor="recurringFrequency">Frequency *</Label>
                  <Select
                    id="recurringFrequency"
                    value={formData.recurringFrequency}
                    onChange={(e) =>
                      setFormData({ ...formData, recurringFrequency: e.target.value })
                    }
                    required
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recurringEndDate">End Date (optional)</Label>
                  <Input
                    id="recurringEndDate"
                    type="date"
                    value={formData.recurringEndDate}
                    onChange={(e) =>
                      setFormData({ ...formData, recurringEndDate: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recurringOccurrences">Number of Occurrences (optional)</Label>
                  <Input
                    id="recurringOccurrences"
                    type="number"
                    min="1"
                    value={formData.recurringOccurrences}
                    onChange={(e) =>
                      setFormData({ ...formData, recurringOccurrences: e.target.value })
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : mode === 'edit' ? 'Update Request' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}


