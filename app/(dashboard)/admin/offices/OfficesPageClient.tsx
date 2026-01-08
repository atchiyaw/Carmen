'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Trash2, Edit, Plus } from 'lucide-react'

interface Office {
  _id: string
  name: string
  description?: string
  adminId: {
    _id: string
    name: string
    email: string
  }
  createdAt: string
}

interface User {
  _id: string
  name: string
  email: string
  role: string
}

interface OfficesPageClientProps {
  initialOffices: Office[]
  users: User[]
}

export default function OfficesPageClient({ initialOffices, users }: OfficesPageClientProps) {
  const [offices, setOffices] = useState<Office[]>(initialOffices)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingOffice, setEditingOffice] = useState<Office | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    adminId: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const openModal = (office?: Office) => {
    if (office) {
      setEditingOffice(office)
      setFormData({
        name: office.name,
        description: office.description || '',
        adminId: office.adminId._id,
      })
    } else {
      setEditingOffice(null)
      setFormData({ name: '', description: '', adminId: '' })
    }
    setIsModalOpen(true)
    setError('')
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingOffice(null)
    setFormData({ name: '', description: '', adminId: '' })
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const url = editingOffice
        ? `/api/offices/${editingOffice._id}`
        : '/api/offices'
      const method = editingOffice ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save office')
      }

      const data = await response.json()
      
      if (editingOffice) {
        setOffices(offices.map((o) => (o._id === editingOffice._id ? data.office : o)))
      } else {
        setOffices([data.office, ...offices])
      }

      closeModal()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this office?')) return

    try {
      const response = await fetch(`/api/offices/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete office')
      }

      setOffices(offices.filter((o) => o._id !== id))
    } catch (err: any) {
      alert(err.message)
    }
  }

  const officeAdmins = users.filter((u) => u.role === 'office_admin' || u.role === 'admin')

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Offices</h1>
          <p className="mt-2 text-sm text-gray-600">Manage offices and their administrators</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Office
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {offices.map((office) => (
          <Card key={office._id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle>{office.name}</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openModal(office)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(office._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardDescription>{office.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm">
                <p className="text-muted-foreground">
                  <strong>Admin:</strong> {office.adminId.name}
                </p>
                <p className="text-muted-foreground text-xs mt-1">
                  {office.adminId.email}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>{editingOffice ? 'Edit Office' : 'Add Office'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name">Office Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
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

                <div className="space-y-2">
                  <Label htmlFor="adminId">Office Administrator *</Label>
                  <Select
                    id="adminId"
                    value={formData.adminId}
                    onChange={(e) => setFormData({ ...formData, adminId: e.target.value })}
                    required
                  >
                    <option value="">Select an administrator</option>
                    {officeAdmins.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={closeModal}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : editingOffice ? 'Update' : 'Create'}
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


