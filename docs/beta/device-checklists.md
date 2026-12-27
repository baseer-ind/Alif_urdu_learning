# Physical-device checklists

So far all testing has been automated in Chromium with phone emulation, so **none of these have been run on a real device yet**. Record the device, OS version, browser version, date and tester for each run.

## Android: Chrome
- [ ] The preview opens; the layout fits with no sideways scrolling, in portrait and landscape.
- [ ] Menu → *Add to Home screen* (or the install prompt). It opens from the icon without the address bar.
- [ ] Day 1 finishes. Tap targets are comfortable and the Urdu renders in Nastaliq (not boxes or a fallback font).
- [ ] Audio plays from *Listen*. A word with withheld audio shows as unavailable and doesn't block the activity.
- [ ] Tracing follows the finger and the page doesn't scroll while tracing.
- [ ] The phone's back button inside an activity returns to the day overview.
- [ ] Finish an activity, then close the app from recent apps on the finish screen. Reopen: the XP is kept.
- [ ] Profile → Study offline → download *All stories*. Turn on airplane mode, open a story from the home-screen icon and play a word.
- [ ] Airplane mode cold start: force-close the app, reopen it offline, and check that home and today's day open.
- [ ] Backup: download the file, clear site data (Settings → Apps → Chrome → Storage, or site settings), restore it, and check that progress is back.
- [ ] With the system font size at its largest setting, text still fits and nothing overlaps.
- [ ] TalkBack: the main buttons on home, a day and Revise have spoken labels.
- [ ] Microphone: read-aloud asks for permission and works, and denying permission doesn't break the lesson. Adults with the access code: turn on "Cloud pronunciation check" in Profile and read one sentence. As Child or Teen, the option is not shown.

## iPhone: Safari
- [ ] The preview opens; safe areas are respected (no content under the notch or the home bar).
- [ ] Share → *Add to Home Screen*. It opens full screen from the icon.
- [ ] Day 1 finishes. The Urdu renders in Nastaliq.
- [ ] Audio plays after the first tap (iOS blocks audio until the user taps). The mute switch behaviour is noted.
- [ ] Tracing works with a finger, and the page doesn't bounce or scroll while tracing.
- [ ] A swipe from the left edge (back) inside an activity returns to the day overview.
- [ ] Close on the finish screen (swipe the app away). Reopen: the XP is kept.
- [ ] Study offline: download a part, check it in airplane mode from the home-screen icon. **iOS-specific:** reopen after 7+ days without using the app. Safari may clear site storage, including progress, for sites not added to the home screen, so record whether progress and downloads survive.
- [ ] Airplane mode cold start from the home-screen icon.
- [ ] Backup: the download saves to Files, and restoring from Files works.
- [ ] Settings → Accessibility → Larger Text, and Reduce Motion: layouts hold and animations calm down.
- [ ] VoiceOver: the main buttons have labels, and the Urdu is read (or at least announced) rather than skipped.
