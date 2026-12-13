import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { dateLabel, money, timeLabel } from './format.js';

export const ticketCode = (booking) =>
  `ENCORE|${booking.id}|${booking.eventId}|${booking.tickets}|${booking.status}`;

export const qrImage = (booking) => QRCode.toDataURL(ticketCode(booking), { width: 360, margin: 1 });

const loadImage = (source) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });

async function drawTicket(booking) {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1100;
  const context = canvas.getContext('2d');

  context.fillStyle = '#331413';
  context.fillRect(0, 0, 720, 1100);
  context.fillStyle = '#ffffff';
  context.beginPath();
  context.roundRect(40, 40, 640, 1020, 40);
  context.fill();
  context.fillStyle = '#ff4655';
  context.beginPath();
  context.roundRect(40, 40, 640, 150, [40, 40, 0, 0]);
  context.fill();

  context.textAlign = 'center';
  context.fillStyle = '#ffffff';
  context.font = '800 44px sans-serif';
  context.fillText('ENCORE TICKET', 360, 130);
  context.fillStyle = '#140a0b';
  context.font = '700 34px sans-serif';
  context.fillText(booking.event.name, 360, 260, 580);

  const rows = [
    ['Date', `${dateLabel(booking.event.startsAt)}, ${timeLabel(booking.event.startsAt)}`],
    ['Venue', `${booking.event.venue}, ${booking.event.city}`],
    ['Tickets', String(booking.tickets)],
    ['Total paid', money(booking.total)],
    ['Booking ID', booking.id]
  ];
  rows.forEach(([label, value], index) => {
    const y = 330 + index * 74;
    context.fillStyle = '#8a7b7b';
    context.font = '500 20px sans-serif';
    context.fillText(label, 360, y);
    context.fillStyle = '#140a0b';
    context.font = '600 26px sans-serif';
    context.fillText(value, 360, y + 34, 580);
  });

  context.drawImage(await loadImage(await qrImage(booking)), 230, 730, 260, 260);
  return canvas;
}

function save(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
}

export async function downloadImage(booking) {
  save((await drawTicket(booking)).toDataURL('image/png'), `ticket-${booking.id}.png`);
}

export async function downloadPdf(booking) {
  const canvas = await drawTicket(booking);
  const pdf = new jsPDF({ unit: 'px', format: [canvas.width, canvas.height], hotfixes: ['px_scaling'] });
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, canvas.width, canvas.height);
  pdf.save(`ticket-${booking.id}.pdf`);
}

export function downloadCalendar(booking) {
  const stamp = (date) => new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const escape = (text) => text.replace(/[\\,;]/g, '\\$&').replace(/\n/g, '\\n');
  const start = new Date(booking.event.startsAt);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Encore//Tickets//EN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@encore`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(start.getTime() + 2 * 3600000)}`,
    `SUMMARY:${escape(booking.event.name)}`,
    `LOCATION:${escape(`${booking.event.venue}, ${booking.event.city}`)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  save(url, 'event.ics');
  URL.revokeObjectURL(url);
}
