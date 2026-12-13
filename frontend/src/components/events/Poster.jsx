import { Drama, GraduationCap, Laugh, Mic2, Music, PartyPopper, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { resolveEventImage } from '../../utils/eventImages.js';
import './Poster.css';

const ICONS = { concert: Music, conference: Mic2, sports: Trophy, theatre: Drama, comedy: Laugh, festival: PartyPopper, workshop: GraduationCap };

export default function Poster({ event, className = '' }) {
  const [failed, setFailed] = useState(false);
  const Icon = ICONS[event.category] ?? Music;
  const src = resolveEventImage(event);

  useEffect(() => setFailed(false), [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }
  return (
    <div className={`poster poster-${event.category} ${className}`} aria-hidden="true">
      <Icon className="poster-icon" />
    </div>
  );
}
