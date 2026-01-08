'use client'

import { useEffect, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'

interface CalendarEvent {
  id: string
  title: string
  start: Date | string
  end: Date | string
  backgroundColor?: string
  borderColor?: string
  extendedProps: {
    roomName: string
    officeName: string
    purpose: string
    status: string
    requesterName: string
    attendees?: number
  }
}

interface RoomCalendarProps {
  events: CalendarEvent[]
  onEventClick?: (event: CalendarEvent) => void
}

const officeColors: Record<string, string> = {}

function getOfficeColor(officeName: string): string {
  if (!officeColors[officeName]) {
    const colors = [
      '#3b82f6', // blue
      '#10b981', // green
      '#f59e0b', // amber
      '#ef4444', // red
      '#8b5cf6', // purple
      '#ec4899', // pink
      '#06b6d4', // cyan
      '#84cc16', // lime
    ]
    const index = Object.keys(officeColors).length % colors.length
    officeColors[officeName] = colors[index]
  }
  return officeColors[officeName]
}

export default function RoomCalendar({ events, onEventClick }: RoomCalendarProps) {
  const calendarRef = useRef<FullCalendar>(null)
  const [view, setView] = useState('dayGridMonth')
  const [filterOffice, setFilterOffice] = useState<string>('all')

  const uniqueOffices = Array.from(
    new Set(events.map((e) => e.extendedProps.officeName))
  ).sort()

  const filteredEvents =
    filterOffice === 'all'
      ? events
      : events.filter((e) => e.extendedProps.officeName === filterOffice)

  const handleEventClick = (clickInfo: any) => {
    if (onEventClick) {
      onEventClick(clickInfo.event.extendedProps)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Room Calendar</h2>
          <p className="text-sm text-muted-foreground">View all scheduled room requests</p>
        </div>
        <div className="flex gap-2 items-center">
          <Select
            value={view}
            onChange={(e) => {
              setView(e.target.value)
              if (calendarRef.current) {
                const calendarApi = calendarRef.current.getApi()
                calendarApi.changeView(e.target.value)
              }
            }}
          >
            <option value="dayGridMonth">Month</option>
            <option value="timeGridWeek">Week</option>
            <option value="timeGridDay">Day</option>
          </Select>
          {uniqueOffices.length > 0 && (
            <Select value={filterOffice} onChange={(e) => setFilterOffice(e.target.value)}>
              <option value="all">All Offices</option>
              {uniqueOffices.map((office) => (
                <option key={office} value={office}>
                  {office}
                </option>
              ))}
            </Select>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={view}
            events={filteredEvents.map((event) => ({
              ...event,
              backgroundColor: getOfficeColor(event.extendedProps.officeName),
              borderColor: getOfficeColor(event.extendedProps.officeName),
            }))}
            eventClick={handleEventClick}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            height="auto"
            eventDisplay="block"
            dayMaxEvents={3}
            moreLinkClick="popover"
          />
        </CardContent>
      </Card>

      {uniqueOffices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Legend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {uniqueOffices.map((office) => (
                <div key={office} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: getOfficeColor(office) }}
                  />
                  <span className="text-sm">{office}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}


