import { useRef } from 'react';
import { useNow } from '../../hooks/useNow.js';
import { useHistoryModal } from '../../hooks/useHistoryModal.js';
import BookingModal from '../bookings/BookingModal.jsx';
import EventCard from './EventCard.jsx';

export default function EventGrid({ events, onRefresh }) {
  const now = useNow(30000);
  const booking = useHistoryModal('book');
  const lastSelected = useRef(null);
  const match = events.find((event) => event.id === booking.target);
  if (match) lastSelected.current = match;
  const selected = lastSelected.current?.id === booking.target ? lastSelected.current : match;

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {events.map((event, index) => (
          <EventCard
            key={event.id}
            event={event}
            index={index}
            now={now}
            onBook={(item) => booking.open(item.id)}
            onSavedChange={onRefresh}
          />
        ))}
      </div>
      <BookingModal open={booking.isOpen && Boolean(selected)} event={selected} onClose={booking.close} onRefresh={onRefresh} />
    </>
  );
}
