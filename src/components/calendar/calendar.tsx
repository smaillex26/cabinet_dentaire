'use client'

import { useState, useEffect, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { EventInput } from '@fullcalendar/core'
import { AppointmentWithRelations } from '@/types'
import { formatDateTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface CalendarProps {
  appointments: AppointmentWithRelations[]
  practitioners: Array<{
    id: string
    user: { name: string | null }
    color: string | null
  }>
  onDateSelect?: (date: Date) => void
  onEventClick?: (appointment: AppointmentWithRelations) => void
  onEventDrop?: (appointmentId: string, newStart: Date, newEnd: Date) => void
  onEventResize?: (appointmentId: string, newStart: Date, newEnd: Date) => void
  onDateRangeChange?: (start: Date, end: Date) => void
  height?: string | number
  initialView?: 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'
  readOnly?: boolean
}

export function Calendar({
  appointments,
  practitioners,
  onDateSelect,
  onEventClick,
  onEventDrop,
  onEventResize,
  onDateRangeChange,
  height = 'auto',
  initialView = 'timeGridWeek',
  readOnly = false,
}: CalendarProps) {
  const calendarRef = useRef<FullCalendar>(null)
  const [currentView, setCurrentView] = useState(initialView)
  const [currentDate, setCurrentDate] = useState(new Date())

  // Convert appointments to FullCalendar events
  const events: EventInput[] = appointments.map((appointment) => ({
    id: appointment.id,
    title: `${appointment.patient.firstName} ${appointment.patient.lastName}`,
    start: appointment.start,
    end: appointment.end,
    backgroundColor: appointment.practitioner.color || '#5F6E8D',
    borderColor: appointment.practitioner.color || '#5F6E8D',
    textColor: '#ffffff',
    extendedProps: {
      appointment,
    },
    display: 'block',
  }))

  const handleDateSelect = (selectInfo: any) => {
    if (onDateSelect && !readOnly) {
      onDateSelect(selectInfo.start)
    }
  }

  const handleEventClick = (clickInfo: any) => {
    if (onEventClick) {
      onEventClick(clickInfo.event.extendedProps.appointment)
    }
  }

  const handleEventDrop = (dropInfo: any) => {
    if (onEventDrop && !readOnly) {
      const appointmentId = dropInfo.event.id
      const newStart = dropInfo.event.start
      const newEnd = dropInfo.event.end
      onEventDrop(appointmentId, newStart, newEnd)
    }
  }

  const handleEventResize = (resizeInfo: any) => {
    if (onEventResize && !readOnly) {
      const appointmentId = resizeInfo.event.id
      const newStart = resizeInfo.event.start
      const newEnd = resizeInfo.event.end
      onEventResize(appointmentId, newStart, newEnd)
    }
  }

  const handleDatesSet = (dateInfo: any) => {
    if (onDateRangeChange) {
      onDateRangeChange(dateInfo.start, dateInfo.end)
    }
  }

  const changeView = (view: string) => {
    if (calendarRef.current) {
      const calendar = calendarRef.current.getApi()
      calendar.changeView(view)
      setCurrentView(view as any)
    }
  }

  const goToToday = () => {
    if (calendarRef.current) {
      const calendar = calendarRef.current.getApi()
      calendar.today()
    }
  }

  const goToPrev = () => {
    if (calendarRef.current) {
      const calendar = calendarRef.current.getApi()
      calendar.prev()
    }
  }

  const goToNext = () => {
    if (calendarRef.current) {
      const calendar = calendarRef.current.getApi()
      calendar.next()
    }
  }

  const getViewTitle = () => {
    if (calendarRef.current) {
      const calendar = calendarRef.current.getApi()
      return calendar.view.title
    }
    return ''
  }

  return (
    <Card>
      <CardContent className="p-0">
        {/* Calendar Toolbar */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPrev}
            >
              ←
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
            >
              Aujourd'hui
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToNext}
            >
              →
            </Button>
            <h2 className="text-lg font-semibold ml-4">
              {getViewTitle()}
            </h2>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant={currentView === 'dayGridMonth' ? 'default' : 'outline'}
              size="sm"
              onClick={() => changeView('dayGridMonth')}
            >
              Mois
            </Button>
            <Button
              variant={currentView === 'timeGridWeek' ? 'default' : 'outline'}
              size="sm"
              onClick={() => changeView('timeGridWeek')}
            >
              Semaine
            </Button>
            <Button
              variant={currentView === 'timeGridDay' ? 'default' : 'outline'}
              size="sm"
              onClick={() => changeView('timeGridDay')}
            >
              Jour
            </Button>
          </div>
        </div>

        {/* Calendar Component */}
        <div className="p-4">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={initialView}
            headerToolbar={false}
            height={height}
            locale="fr"
            firstDay={1} // Monday
            slotMinTime="08:00:00"
            slotMaxTime="20:00:00"
            slotDuration="00:30:00"
            slotLabelInterval="01:00:00"
            events={events}
            selectable={!readOnly}
            selectMirror={true}
            editable={!readOnly}
            droppable={!readOnly}
            select={handleDateSelect}
            eventClick={handleEventClick}
            eventDrop={handleEventDrop}
            eventResize={handleEventResize}
            datesSet={handleDatesSet}
            eventDisplay="block"
            dayMaxEvents={false}
            moreLinkClick="popover"
            eventTimeFormat={{
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }}
            slotLabelFormat={{
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }}
            businessHours={{
              daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
              startTime: '09:00',
              endTime: '18:00',
            }}
            selectConstraint={{
              start: '08:00',
              end: '20:00',
            }}
            eventConstraint={{
              start: '08:00',
              end: '20:00',
            }}
          />
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center p-4 border-t bg-neutral-50">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-neutral-600">Praticiens:</span>
            {practitioners.map((practitioner) => (
              <div
                key={practitioner.id}
                className="flex items-center space-x-2"
              >
                <div
                  className="w-4 h-4 rounded"
                  style={{
                    backgroundColor: practitioner.color || '#5F6E8D',
                  }}
                />
                <span className="text-sm">{practitioner.user.name}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
