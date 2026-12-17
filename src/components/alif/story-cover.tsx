import crow from '@/assets/story-0.jpg';
import woodcutter from '@/assets/story-1.jpg';
import lion from '@/assets/story-2.jpg';
import family from '@/assets/story-3.jpg';
import {StoryArt} from '@/lib/story-art';
import type {Story} from '@/lib/stories';
const covers=[crow,woodcutter,lion,family];
// Picture books use their own first illustration; the older stories use a painted cover.
export function StoryCover({story,className=''}:{story:Story;className?:string}) {
 if(story.coverArt)return <StoryArt art={story.coverArt} className={`story-cover story-cover-art ${className}`}/>;
 return <img src={covers[story.cover]} alt="" width={762} height={506} loading="lazy" className={`story-cover ${className}`}/>;
}
