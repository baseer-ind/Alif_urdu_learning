import {createFileRoute,Link} from '@tanstack/react-router';
import {ArrowLeft,ShieldCheck} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {PageTitle} from '@/components/alif/shell';

// Official privacy contact. Left empty until the owner supplies a real address;
// while empty, no contact line is shown (never publish a placeholder).
const privacyContact='';

export const Route=createFileRoute('/privacy')({head:()=>({meta:[{title:'Privacy — Alif'},{name:'description',content:'How Alif handles data: no accounts, progress saved on your device, optional microphone use, and the outside services Alif relies on.'},{property:'og:title',content:'Privacy — Alif'},{property:'og:description',content:'What Alif saves, what it sends to outside services, and guidance for parents.'},{property:'og:type',content:'website'}]}),component:Privacy});

function Privacy(){
 return <div className="legal">
  <div className="legal-badge"><ShieldCheck size={26}/></div>
  <PageTitle title="Privacy" subtitle="Last updated 20 December 2026"/>
  <p className="legal-lead">Alif is an app for learning to read and write Urdu. There are no accounts, and your learning progress is saved in your browser on your device. Alif shows no ads and has no analytics or tracking tools. Some features use outside services. This page explains which ones and what they receive.</p>

  <section className="legal-section"><h2>What is saved on your device</h2>
   <p>Alif saves your progress in your browser’s storage on this device. That includes:</p>
   <ul><li>lessons and days completed</li><li>points and streak</li><li>your level-test result</li><li>the language you chose</li><li>your character</li><li>any name you type for a certificate</li><li>whether you have seen the microphone notice</li></ul>
   <p>This information is not sent to Alif.</p>
   <p>Alif also saves a few things that are not about you: links to narration audio it has already played, so it plays faster next time, and an offline copy of the app’s files, so it can open without internet.</p>
   <p>Alif keeps a backup copy of your last good save, but that copy is also in the same browser on the same device. It helps if a save becomes damaged. It does not protect you if you clear this site’s data, use private browsing, or switch to another device or browser. In those cases progress is lost and cannot be recovered, because Alif has no copy. If the browser blocks saving, Alif shows a warning.</p>
  </section>

  <section className="legal-section"><h2>Microphone and speaking activities</h2>
   <p>Speaking activities, such as reading a sentence aloud, are optional. You can use every other part of Alif without the microphone.</p>
   <p>Before the first speaking activity, Alif shows a short notice explaining what happens. The microphone is only used after you tap the microphone button, and your browser asks for permission first. You can say no, or turn the permission off later in your browser’s settings.</p>
  </section>

  <section className="legal-section"><h2>How your voice is turned into text</h2>
   <p>Alif uses one of two methods.</p>
   <ul>
    <li><strong>Cloud speech recognition (Google).</strong> When your browser supports it, Alif records a short clip, up to about 8 seconds. It sends the clip through Alif’s server to Google Cloud Speech-to-Text, which turns it into text. Alif’s server passes the text back to the app and does not save the recording. Google receives and processes the recording under its own terms and privacy policy. Alif cannot control what Google does with it.</li>
    <li><strong>Your browser’s speech recognition.</strong> If cloud recognition isn’t available, Alif uses the speech recognition built into your browser. Depending on the browser, your voice may be handled on your device or sent to the browser maker’s own speech service. Chrome, for example, uses Google. That is covered by the browser maker’s privacy policy.</li>
   </ul>
   <p>Alif only uses the resulting text to compare it with the sentence you were reading. It does not keep the text after you leave the activity.</p>
  </section>

  <section className="legal-section"><h2>Narration (listening to Urdu)</h2>
   <p>When Alif plays Urdu narration, it can create the audio with Google Cloud Text-to-Speech. Only the course’s own Urdu text is sent, never anything you type or say. Alif’s server refuses any text that is not part of the course. If cloud narration is unavailable, your device’s built-in voice reads the text instead.</p>
  </section>

  <section className="legal-section"><h2>Optional narration storage (Supabase)</h2>
   <p>Alif can be set up to keep narration audio it has already created in Supabase Storage, so the same words don’t need to be created again. This store contains only audio of course text and nothing about you. When it is in use, your device downloads that audio directly from Supabase, so Supabase receives the usual technical information that comes with any download, such as your IP address.</p>
  </section>

  <section className="legal-section"><h2>Fonts</h2>
   <p>Alif loads its fonts, including the Urdu Nastaliq font, from Google Fonts. Your browser contacts Google to download them. Google receives the usual technical information that comes with that request, such as your IP address and browser type.</p>
  </section>

  <section className="legal-section"><h2>Hosting and technical logs</h2>
   <p>Alif runs on Cloudflare. As with any website, Cloudflare processes technical information, such as your IP address and the pages requested, to deliver the app and keep it secure. If Google’s speech or narration service returns an error, Alif’s server may record that error message in its technical logs. It does not record your audio there. How long Cloudflare, Google and Supabase keep their own records is set by those companies, not by Alif.</p>
  </section>

  <section className="legal-section"><h2>No ads, no tracking</h2>
   <p>Alif shows no advertising, has no analytics or tracking tools, and does not sell personal information.</p>
  </section>

  <section className="legal-section"><h2>Children and parents</h2>
   <p>Alif is made for children and families. It has no accounts and does not build a profile of a child. Progress stays in the browser on the device.</p>
   <p>Because a child’s voice may be sent to Google during speaking activities, we suggest that a parent or carer:</p>
   <ul><li>decides whether to allow the microphone</li><li>stays nearby during speaking activities</li><li>reminds the child not to say names, addresses or other personal details while recording</li></ul>
   <p>A parent can delete all saved progress at any time by clearing this site’s data in the browser.</p>
  </section>

  <section className="legal-section"><h2>Changes{privacyContact&&<> and contact</>}</h2>
   <p>If this policy changes, the date at the top will be updated.</p>
   {privacyContact&&<p>For questions about privacy, contact <a href={`mailto:${privacyContact}`}><strong>{privacyContact}</strong></a>.</p>}
  </section>

  <Button asChild variant="learn"><Link to="/"><ArrowLeft/>Back to learning</Link></Button>
 </div>;
}
