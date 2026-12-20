// Alif's own logo mark and mascot, drawn as SVG so they stay sharp at every size and cost a few hundred bytes.
import {useId} from 'react';

// A rounded teal tile with a ledge, the letter alif as a tapered stroke, and a yellow accent dot.
export function LogoMark({size=40,className=''}:{size?:number;className?:string}){
 return <svg className={`logo-mark ${className}`} width={size} height={size*1.1} viewBox="0 0 40 44" aria-hidden="true" focusable="false">
  <rect x="0" y="3" width="40" height="41" rx="11" fill="var(--primary-ledge,#005c52)"/>
  <rect x="0" y="0" width="40" height="40" rx="11" fill="var(--primary,#007d70)"/>
  <path d="M23.6 8.4c1.6.1 2.4 1.3 2 2.9l-4.6 20.3c-.3 1.4-1.6 2.1-2.7 1.6-.9-.4-1.2-1.3-.9-2.4l4.3-20c.3-1.6 1-2.5 1.9-2.4z" fill="#fff"/>
  <circle cx="29.4" cy="10.4" r="2.6" fill="var(--accent-yellow,#f9bc1e)"/>
 </svg>;
}

// Bulbul, the bird that sings in Urdu poetry: a round teal body, a crest, and a warm belly.
// Eyes blink and the wing lifts on hover; both stop under prefers-reduced-motion.
export function MascotArt({className='',title='Alif'}:{className?:string;title?:string}){
 const id=useId().replace(/:/g,'');
 return <svg className={`mascot mascot-art ${className}`} viewBox="0 0 120 120" role="img" aria-label={title} focusable="false">
  <defs>
   <radialGradient id={`b${id}`} cx="40%" cy="32%" r="75%"><stop offset="0" stopColor="#25b3a0"/><stop offset="1" stopColor="#007d70"/></radialGradient>
   <radialGradient id={`y${id}`} cx="50%" cy="30%" r="70%"><stop offset="0" stopColor="#fff3d1"/><stop offset="1" stopColor="#f9cf5a"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="112" rx="30" ry="4.5" fill="#193331" opacity=".10"/>
  <path className="mascot-crest" d="M50 34c-2-9 3-19 10-23-1 6 1 9 4 11 2-5 6-8 11-8-4 4-5 9-4 14z" fill="#1f3f3b"/>
  <ellipse cx="60" cy="68" rx="38" ry="37" fill={`url(#b${id})`}/>
  <ellipse cx="60" cy="80" rx="24" ry="22" fill={`url(#y${id})`}/>
  <path d="M51 100c3 3 15 3 18 0" stroke="#e8503a" strokeWidth="4" strokeLinecap="round" fill="none"/>
  <g className="mascot-wing"><path d="M93 62c10 4 14 16 9 26-5-2-12-6-15-12z" fill="#005c52"/></g>
  <path d="M27 62c-10 4-14 16-9 26 5-2 12-6 15-12z" fill="#005c52"/>
  <g className="mascot-eyes">
   <circle cx="47" cy="57" r="9.5" fill="#fff"/><circle cx="73" cy="57" r="9.5" fill="#fff"/>
   <circle cx="49" cy="58" r="5" fill="#193331"/><circle cx="71" cy="58" r="5" fill="#193331"/>
   <circle cx="50.8" cy="56" r="1.8" fill="#fff"/><circle cx="72.8" cy="56" r="1.8" fill="#fff"/>
  </g>
  <circle cx="37" cy="70" r="5" fill="#ff8f7a" opacity=".55"/><circle cx="83" cy="70" r="5" fill="#ff8f7a" opacity=".55"/>
  <path d="M55 66h10l-5 7z" fill="#f39a1e" stroke="#c46f0a" strokeWidth="1" strokeLinejoin="round"/>
  <path d="M50 104v6m-4 0h8M70 104v6m-4 0h8" stroke="#f39a1e" strokeWidth="3" strokeLinecap="round"/>
 </svg>;
}
