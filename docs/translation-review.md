# Translations that need a native speaker

The public website (`src/lib/site-copy.ts`) is written in English and drafted in Hindi, Arabic, Bengali, Spanish and Urdu. **None of the five drafts has been checked by a native speaker yet.** Treat them as drafts until someone who reads the language fluently signs them off.

## How to review
1. Open each version on a phone: https://alif.arusa.app/?lang=hi (likewise `ar`, `bn`, `es`, `ur`).
2. Read every section: header, hero, facts, "How you learn", the letter demo, course, families, free/offline, safety, FAQ, final band and footer.
3. Send corrections to alif@arusa.app, or edit `src/lib/site-copy.ts` directly. Arguments to `text()` are in this order: English, Hindi, Arabic, Bengali, Spanish, Urdu.

## Points to check first
| Language | What to check |
|---|---|
| All | Product names stay as they are: "ARUSA", "Google", the ₹0 price. The FAQ's publisher name, Nazarat Nashr-o-Isha'at, is transliterated: confirm the spelling the publisher uses in each script. |
| Hindi | Whether "दोहराई" (revision) and "प्रगति" (progress) read naturally, or should use the app's existing words. Nuqta spellings (मुफ़्त, ज़रूरत, क़दम) were kept on purpose. |
| Arabic | The product name is written «ألف». Confirm that readers won't take it for the word "thousand". |
| Bengali | Tone (আপনি throughout, তুমি for the children's card). Confirm that mixing the two is acceptable. |
| Spanish | Neutral Latin-American/European wording; "tú" form throughout. |
| Urdu | Nastaliq line breaks in the hero heading on small phones; "ہم آہنگی" for sync (the app elsewhere may say "سنک"). |

## Added with the redesign (2027-01-01)
New sentences, also drafts:
- the official headline "Learn to read and write Urdu, one day at a time." and the supporting line "Learn at your own pace, with guidance in your preferred language." (owner-chosen wording; only the translations need review);
- the three audience chips;
- the "From lesson 1" word card. Its Urdu gloss for انار is "ایک پھل". Please confirm or replace it.
- "What you'll be able to do" and its three cards;
- "Follow a daily plan";
- "The honest details".

## Not covered here
The app screens themselves were already translated earlier: `src/lib/*-copy.ts` and `text()` calls across the app. Their native-speaker review status is tracked separately in `docs/FEATURE_STATUS.md`.

Verification status: **drafted, not native-reviewed**.
