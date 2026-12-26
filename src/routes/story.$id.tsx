import {createFileRoute,Link,notFound} from '@tanstack/react-router';
import {Button} from '@/components/ui/button';
import {BookReader} from '@/components/alif/book-reader';
import {useProgress} from '@/lib/progress';
import {stories,storyCopy} from '@/lib/stories';

export const Route=createFileRoute('/story/$id')({
 loader:({params})=>{const story=stories.find(s=>s.id===params.id);if(!story?.sentences?.length)throw notFound();return story;},
 head:({loaderData})=>{const title=loaderData?`${loaderData.title.en} — Urdu story with Alif`:'Story not found — Alif';const description=loaderData?`${loaderData.description.en} Read in Urdu with sentence-by-sentence pronunciation feedback.`:'This Urdu story could not be found.';return {meta:[{title},{name:'description',content:description},{property:'og:title',content:title},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...(!loaderData?[{name:'robots',content:'noindex'}]:[])]};},
 component:StoryReader,
 notFoundComponent:StoryNotFound,
});
function StoryNotFound(){const {t}=useProgress();return <div className="story-empty"><h1>{t(storyCopy.noStories)}</h1><Button asChild variant="outline"><Link to="/stories">{t(storyCopy.back)}</Link></Button></div>;}
function StoryReader(){const story=Route.useLoaderData();if(!story?.sentences?.length)return <StoryNotFound/>;return <BookReader key={story.id} story={story}/>;}
