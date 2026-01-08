'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Trash2, Edit, Plus } from 'lucide-react'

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

interface RoomsPageClientProps {
  initialRooms: Room[]
  offices: Office[]
}

export default function RoomsPageClient({ initialRooms, offices }: RoomsPageClientProps) {
  const [rooms, setRooms] = useState<Room[]>(initialRooms)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    officeId: '',
    capacity: '',
    amenities: '',
    description: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const openModal = (room?: Room) => {
    if (room) {
      setEditingRoom(room)
      setFormData({
        name: room.name,
        officeId: room.officeId._id,
        capacity: room.capacity?.toString() || '',
        amenities: Array.isArray(room.amenities)
          ? room.amenities.join(', ')
          : '',
        description: room.description || '',
      })
    } else {
      setEditingRoom(null)
      setFormData({
        name: '',
        officeId: '',
        capacity: '',
        amenities: '',
        description: '',
      })
    }
    setIsModalOpen(true)
    setError('')
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingRoom(null)
    setFormData({
      name: '',
      officeId: '',
      capacity: '',
      amenities: '',
      description: '',
    })
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const amenitiesArray = formData.amenities
        ? formData.amenities.split(',').map((a) => a.trim()).filter((a) => a)
        : undefined

      const payload = {
        name: formData.name,
        officeId: formData.officeId,
        capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
        amenities: amenitiesArray,
        description: formData.description,
      }

      const url = editingRoom ? `/api/rooms/${editingRoom._id}` : '/api/rooms'
      const method = editingRoom ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save room')
      }

      const data = await response.json()

      if (editingRoom) {
        setRooms(rooms.map((r) => (r._id === editingRoom._id ? data.room : r)))
      } else {
        setRooms([data.room, ...rooms])
      }

      closeModal()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this room?')) return

    try {
      const response = await fetch(`/api/rooms/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete room')
      }

      setRooms(rooms.filter((r) => r._id !== id))
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rooms</h1>
          <p className="mt-2 text-sm text-gray-600">Manage rooms and their details</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Room
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rooms.map((room) => (
          <Card key={room._id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle>{room.name}</CardTitle>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => openModal(room)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(room._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardDescription>
                Office: {room.officeId.name}
                {room.capacity && ` • Capacity: ${room.capacity}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {room.description && (
                <p className="text-sm text-muted-foreground mb-2">{room.description}</p>
              )}
              {room.amenities && Array.isArray(room.amenities) && room.amenities.length > 0 && (
                <div className="text-sm">
                  <strong>Amenities:</strong>{' '}
                  <span className="text-muted-foreground">{room.amenities.join(', ')}</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>{editingRoom ? 'Edit Room' : 'Add Room'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name">Room Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="officeId">Office *</Label>
                  <Select
                    id="officeId"
                    value={formData.officeId}
                    onChange={(e) => setFormData({ ...formData, officeId: e.target.value })}
                    required
                  >
                    <option value="">Select an office</option>
                    {offices.map((office) => (
                      <option key={office._id} value={office._id}>
                        {office.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    type="number"
                    min="1"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amenities">Amenities (comma-separated)</Label>
                  <Input
                    id="amenities"
                    value={formData.amenities}
                    onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                    placeholder="Projector, Whiteboard, WiFi"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={closeModal}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : editingRoom ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}


