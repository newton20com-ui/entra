import type {SVGProps} from 'react';
type Name='search'|'compass'|'plus'|'user'|'arrow'|'calendar'|'pin'|'ticket'|'chevron'|'eye'|'eyeoff'|'check'|'music'|'users'|'spark'|'globe'|'back'|'menu'|'link';
const paths:Record<Name,React.ReactNode>={
search:<><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
compass:<><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></>,
plus:<path d="M12 5v14M5 12h14"/>,user:<><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></>,
arrow:<path d="M5 12h14m-6-6 6 6-6 6"/>,back:<path d="M19 12H5m6-6-6 6 6 6"/>,
calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
pin:<><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
ticket:<><path d="M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6Z"/><path d="M15 5v3m0 3v2m0 3v3"/></>,
chevron:<path d="m9 5 7 7-7 7"/>,eye:<><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
eyeoff:<><path d="m3 3 18 18M10 5c.7-.1 1.3-.2 2-.2 7 0 10 7 10 7a20 20 0 0 1-3 4M6 6C3 8 2 12 2 12s3 7 10 7c1.7 0 3-.4 4.2-1"/></>,
check:<path d="m5 12 4 4L19 6"/>,music:<><path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/></>,
users:<><circle cx="9" cy="7" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 4 5v1"/></>,
spark:<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z"/>,
globe:<><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,menu:<path d="M4 6h16M4 12h16M4 18h16"/>,link:<><path d="m10 13 4-4m-6 6-1 1a4 4 0 1 1-6-6l5-5a4 4 0 0 1 6 0m0 14a4 4 0 0 0 6 0l5-5a4 4 0 0 0-6-6l-1 1" transform="translate(1 0) scale(.92)"/></>};
export function Icon({name,...props}:SVGProps<SVGSVGElement>&{name:Name}){return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>}
