STEVE AND BEC'S WINE AND WISKEY TRIVIA CHALLENGE CHRISTMAS EDITION 🎄🏆

A simple iPhone-friendly static website. Only Die Hard is included. Home Alone 2 and Christmas Vacation are planned for later; no quizzes have been built for them yet.

QUICK START: PUBLISH YOUR OWN LINK

1. Extract the ZIP file. Inside you will find index.html, styles.css, app.js, questions.js, answer-key.js, editor.html, editor.js, editor.css, favicon.svg, and this README.
2. From a computer, open https://app.netlify.com/drop (create/sign in to a Netlify account if prompted).
3. Drag the extracted FOLDER containing index.html into the Netlify Drop deploy area. It will give you a live HTTPS website address.
4. Open that URL on both iPhones, or send the link to your wife with iMessage. No Microsoft Forms, app installation, domain purchase, or database is required.
5. If you later update a quiz, upload the same site folder with the updated files to the same Netlify project rather than creating a different site, to keep the same URL. Ensure that the live deployment has all files, especially answer-key.js.

PLAY TOGETHER

- Both players open the same website on their own iPhones, choose Die Hard, and enter different first names.
- The 20 fill-in-the-blank questions follow the movie in order. Answers auto-save on each phone's browser, not in a shared server.
- Complete all answers and tap "Lock in my answers". The form becomes read-only.
- Tap "Send my entry" to share a locked entry with your partner using iPhone Messages (or copy the link and paste it). The link includes your answers in encoded form so treat it as PRIVATE; encoding is not encryption.
- Your partner opens the shared link, then completes/locks their own answers. If they are already playing, they can paste your link under "Have your partner's link or code?" in the locked-entry section.
- After the site has two different locked player entries on the SAME PHONE, the "Reveal scores" button becomes available. It does not open answers by itself. Only when tapped and confirmed does the site load the answer key and reveal both scores and answer review.
- To see the results on both phones, both players must send their locked links to each other, then import each other's entry and tap Reveal separately. Or view the results together on one phone.
- The grading ignores case, spaces and punctuation and recognizes accepted variants in the key. Review close-but-not-identical answers together.

NOTE ABOUT PRIVACY / SPOILERS

The ordinary player page does not load the answer key until Reveal is chosen. The public files answer-key.js and editor.html contain the solutions, however. A technically inclined person could open those files or inspect the site source, so this is a no-spoilers PLAY EXPERIENCE, not a tamperproof security system. A server-side scoring service would be needed to make the answers truly inaccessible before reveal.

There is no server database or account. All saved progress and imported links are stored locally on the phone. Clearing Safari website data, browsing privately, or using a different browser may lose entries. Entry links contain answers; do not post them publicly. The URL may be very long.

EDIT A MOVIE OR ADD A NEW ONE LATER

- Open the separately named /editor.html page of your deployed site. WARNING: this page includes answer keys and spoilers. Avoid it while playing.
- Choose the movie and edit its questions and accepted answers. You can add another movie, reorder questions, or remove questions; e.g. Home Alone 2 and Christmas Vacation can be added when you have picked their questions.
- Choose "Download quiz ZIP". Unzip movie-night-quiz-update.zip. It contains two updated files: questions.js and answer-key.js.
- Replace the two files in your website's source folder, then redeploy that same folder. The quiz won't change for players until you upload it. This editor is not a password-protected management console.
- Editing generates a new quiz revision. Complete games underway BEFORE redeploying; entries from different revisions are intentionally not compatible.
- Never put an answer key in questions.js or index.html. Keep the answer key in answer-key.js; it is lazy-loaded only after Reveal.

HOSTING REQUIREMENTS

You need only one static-site host login (Netlify is an example), a computer/browser that can extract and upload a ZIP/folder, and your iPhones for playing. The website does not require us to know your passwords, card details, phone numbers, Apple IDs, or your wife's contact information.

This site has no analytics, external JavaScript, or tracking. No external images, fonts or movie art are fetched. Emoji appearance varies by device. If the hosting service uses its own visitor logging, refer to its policy.
