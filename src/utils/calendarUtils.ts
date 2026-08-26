// Calendar utilities for Google Calendar, Apple Calendar / iCS exports, and Navigation routes

export interface CalendarEventData {
  title: string;
  details: string;
  location: string;
  date: string; // YYYY-MM-DD
  startTime: string; // e.g. "09:00", "09:00 AM"
  endTime: string; // e.g. "10:00", "10:00 AM"
}

// Convert "09:00 AM" or "14:30" and "YYYY-MM-DD" to standard YYYYMMDDTHHmmSS format
function parseToCalendarDate(dateStr: string, timeStr: string): string {
  try {
    const cleanDate = dateStr.replace(/-/g, '');
    let cleanTime = timeStr.trim();
    let hours = 9;
    let minutes = 0;

    const isPM = cleanTime.toUpperCase().includes('PM');
    const isAM = cleanTime.toUpperCase().includes('AM');
    cleanTime = cleanTime.replace(/AM|PM/gi, '').trim();

    const parts = cleanTime.split(':');
    if (parts.length >= 2) {
      hours = parseInt(parts[0], 10);
      minutes = parseInt(parts[1], 10);
      if (isPM && hours < 12) hours += 12;
      if (isAM && hours === 12) hours = 0;
    }

    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');

    return `${cleanDate}T${hh}${mm}00`;
  } catch (e) {
    return `${dateStr.replace(/-/g, '')}T090000`;
  }
}

export function generateGoogleCalendarUrl(event: CalendarEventData): string {
  const startISO = parseToCalendarDate(event.date, event.startTime);
  const endISO = parseToCalendarDate(event.date, event.endTime);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${startISO}/${endISO}`,
    details: event.details,
    location: event.location,
    sf: 'true',
    output: 'xml',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadICSFile(event: CalendarEventData, filename = 'agendamento.ics') {
  const startISO = parseToCalendarDate(event.date, event.startTime);
  const endISO = parseToCalendarDate(event.date, event.endTime);
  const nowISO = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lado Saude//App Agenda//PT-BR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@ladosaude.com.br`,
    `DTSTAMP:${nowISO}`,
    `DTSTART:${startISO}`,
    `DTEND:${endISO}`,
    `SUMMARY:${event.title.replace(/\n/g, ' ')}`,
    `DESCRIPTION:${event.details.replace(/\n/g, '\\n')}`,
    `LOCATION:${event.location.replace(/\n/g, ' ')}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT60M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Lembrete de Atendimento - Clínica Lado',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function getGoogleMapsRouteUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function getWazeRouteUrl(address: string): string {
  return `https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`;
}
