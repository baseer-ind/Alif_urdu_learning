// Shared learning pieces from the design system: feedback after an answer, a bottom sheet, and Urdu text.
import {CheckCircle2,RotateCcw,X} from 'lucide-react';
import {useEffect,useRef,type ReactNode} from 'react';

// Shown after an answer. Correct answers pop in; a wrong one nudges once and stays calm.
// role="status" lets screen readers hear the result without moving focus.
export function FeedbackPanel({good,children,className=''}:{good:boolean;children:ReactNode;className?:string}){
 return <div role="status" className={`feedback ${good?'good':'retry'} ${className}`}>
  <span className="feedback-icon" aria-hidden="true">{good?<CheckCircle2 size={20}/>:<RotateCcw size={18}/>}</span>
  <span>{children}</span>
 </div>;
}

// A bottom sheet on phones and a centred panel on larger screens, built on <dialog>
// so focus trapping, Escape and the backdrop come from the browser.
export function Sheet({open,onClose,title,closeLabel,children}:{open:boolean;onClose:()=>void;title:string;closeLabel:string;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=ref.current;if(!d)return;if(open&&!d.open){if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');}else if(!open&&d.open){if(typeof d.close==='function')d.close();else d.removeAttribute('open');}},[open]);
 return <dialog ref={ref} className="sheet" aria-labelledby="sheet-title" onClose={onClose} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <div className="sheet-body">
   <span className="sheet-grip" aria-hidden="true"/>
   <div className="sheet-head"><h2 id="sheet-title">{title}</h2><button type="button" className="icon-btn" aria-label={closeLabel} onClick={onClose}><X size={20}/></button></div>
   {children}
  </div>
 </dialog>;
}

// Urdu always gets lang, right-to-left direction and the Nastaliq font with room for its tall shapes.
export function UrduText({children,as:Tag='span',className=''}:{children:ReactNode;as?:'span'|'p'|'div';className?:string}){
 return <Tag lang="ur" dir="rtl" className={`urdu ${className}`}>{children}</Tag>;
}
