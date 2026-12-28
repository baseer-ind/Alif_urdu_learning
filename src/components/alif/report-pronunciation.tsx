import {useSyncExternalStore} from 'react';
import {Flag} from 'lucide-react';
import {toast} from 'sonner';
import {lastSpoken, onSpoken, reportPronunciation} from '@/lib/pronunciation-report';
import {readAccess, reviewBuild} from '@/lib/review';

// Small floating flag for testers: reports the narration that just played.
export function ReportPronunciation() {
  const key = useSyncExternalStore(onSpoken, lastSpoken, () => '');
  if (!reviewBuild || !key || !readAccess()) return null;
  const word = key.split('@')[0]!;
  return <button type="button" className="report-pronunciation" aria-label={`Report wrong pronunciation of ${word}`}
    onClick={() => {reportPronunciation(key, location.pathname); toast(`Noted “${word}” on this device only. It isn’t sent automatically; to tell us, email feedback@arusa.app.`, {id: 'pronunciation-report', duration: 3000});}}>
    <Flag size={14} aria-hidden="true"/><span lang="ur" dir="rtl">{word.length > 18 ? `${word.slice(0, 18)}…` : word}</span>
  </button>;
}
