'use client'

import { useState } from 'react'
import RoomCalendar from '@/components/calendar/RoomCalendar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'

interface CalendarEvent {
  id: string
  title: string
  start: Date | string
  end: Date | string
  extendedProps: {
    roomName: string
    officeName: string
    purpose: string
    status: string
    requesterName: string
    requesterEmail?: string
    attendees?: number
  }
}

interface CalendarPageClientProps {
  events: CalendarEvent[]
}

export default function CalendarPageClient({ events }: CalendarPageClientProps) {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent['extendedProps'] | null>(null)

  const handleEventClick = (eventData: CalendarEvent['extendedProps']) => {
    setSelectedEvent(eventData)
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <RoomCalendar events={events} onEventClick={handleEventClick} />

      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{selectedEvent.roomName}</CardTitle>
                  <CardDescription>{selectedEvent.officeName}</CardDescription>
                </div>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ×
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-1">Purpose</p>
                <p className="text-sm text-muted-foreground">{selectedEvent.purpose}</p>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Requested by</p>
                <p className="text-sm text-muted-foreground">
                  {selectedEvent.requesterName}
                  {selectedEvent.requesterEmail && ` (${selectedEvent.requesterEmail})`}
                </p>
              </div>
              {selectedEvent.attendees && (
                <div>
                  <p className="text-sm font-medium mb-1">Attendees</p>
                  <p className="text-sm text-muted-foreground">{selectedEvent.attendees}</p>
                </div>
              )}
              <div>
                <Badge className="bg-green-500">{selectedEvent.status}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}


