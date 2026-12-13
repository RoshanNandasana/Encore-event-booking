const IMAGE_BY_CODE = {
  CLDPLY01: '/Images/Singer Leads a Sea of Stadium Lights.png',
  ARIJIT01: '/Images/Arijit Singh singing under indigo lights.png',
  STANDUP1: '/Images/Mischievous comic under crimson lights.png',
  CRICKET1: '/Images/Lofted Drive Under Floodlights.png',
  DEVCONF1: '/Images/Engineer Presenting on a Tech Stage.png',
  THEATRE1: '/Images/Midnight Monologue in Amber Light.png',
  FEST0001: '/Images/Sunset Paneer Tikka and Live Music.png',
  WORKSHP1: '/Images/Hands Shaping a Terracotta Vase.png',
  INDIE001: '/Images/Rooftop Song Under Delhi Lights.png',
  MARATHN1: '/Images/Midnight runners beneath Mumbai\u2019s Queen\u2019s Necklace.png'
};

const IMAGE_BY_NAME = {
  'coldplay tribute night': IMAGE_BY_CODE.CLDPLY01,
  'arijit singh live': IMAGE_BY_CODE.ARIJIT01,
  'stand-up comedy saturday': IMAGE_BY_CODE.STANDUP1,
  'city cricket finals': IMAGE_BY_CODE.CRICKET1,
  'devcraft conference': IMAGE_BY_CODE.DEVCONF1,
  'midnight monologues': IMAGE_BY_CODE.THEATRE1,
  'sunset food and music fest': IMAGE_BY_CODE.FEST0001,
  'pottery weekend workshop': IMAGE_BY_CODE.WORKSHP1,
  'indie rooftop sessions': IMAGE_BY_CODE.INDIE001,
  'coastal night run': IMAGE_BY_CODE.MARATHN1
};

export function resolveEventImage(event) {
  if (!event) return '';
  if (event.imageUrl) return event.imageUrl;
  const codeKey = event.code?.trim().toUpperCase();
  if (codeKey && IMAGE_BY_CODE[codeKey]) return IMAGE_BY_CODE[codeKey];
  const nameKey = event.name?.trim().toLowerCase();
  return (nameKey && IMAGE_BY_NAME[nameKey]) || '';
}
