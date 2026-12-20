🎄🍷🥃 STEVE & BEC'S WINE & WHISKEY TRIVIA CHALLENGE — NEW MOVIE ROUNDS

TWO NEW ROUNDS (20 short-answer questions each):
  🏨 Home Alone 2: Lost in New York
  🎄 National Lampoon's Christmas Vacation

IMPORTANT: This is a non-destructive ADD-ON because the live GitHub repository's
source files couldn't be downloaded to verify its internals. It DOES NOT replace
or modify your working Die Hard quiz, practice round, original answer keys,
editor, styling, or app.js.

HOW TO INSTALL (GitHub Pages already hosts your site):
1. Extract this ZIP on your computer.
2. In your 'wallstk/wine-whiskey-trivia' GitHub repository, on the 'main' branch,
   use Add file > Upload files.
3. Upload these EIGHT files to the repository ROOT next to index.html:
   - holiday-game.html
   - holiday-game.css
   - holiday-game.js
   - holiday-movie-data.js
   - holiday-answer-key.js       (contains SPOILERS: do not open)
   - holiday-menu.js
   - home-alone-2.html
   - christmas-vacation.html
4. Commit the eight new files. KEEP all existing files exactly as they are.
5. After GitHub Pages finishes publishing, play directly at:
   https://wallstk.github.io/wine-whiskey-trivia/home-alone-2.html
   https://wallstk.github.io/wine-whiskey-trivia/christmas-vacation.html
6. OPTIONAL: To put the new movies right on the EXISTING homepage,
   edit your existing index.html, add this line immediately before </body>,
   and commit the change:
       <script defer src="holiday-menu.js"></script>
   This adds two separate movie buttons, without changing your existing quiz UI.
   Do not upload this README-UPDATE.txt unless you want to keep it as a note.

HOW TO PLAY ON TWO IPHONES:
1. Each of you opens the SAME new-movie URL on your own phone.
2. Enter your player name, answer questions chronologically, and tap Lock.
3. Share your locked entry code to the other person in iMessage.
4. Paste the other person's locked code into the import box. Both player entries
   must be locked before scores can be revealed.
5. Together, choose Reveal Both Scores to score each player out of 20.
   One point per answer, with common alternate spellings accepted.
6. If automatic grading misses a reasonable response, tap Award point under
   the revealed answer. The original locked text still cannot be changed.

NO-SPOILER DESIGN:
- New public quiz text is in holiday-movie-data.js; answers are not embedded there.
- The spoiler key is in holiday-answer-key.js and loaded by holiday-game.js
  only after tapping the Reveal Both Scores button.
- Don't open holiday-answer-key.js before playing.
- GitHub Pages is a PUBLIC static site; the answer-key file can technically
  be opened by someone who deliberately inspects the site's files. This is
  hidden during normal play, NOT a secure server-side secret.

GAME STATE:
- Each phone saves its own progress in that browser's localStorage.
- Answers cannot be edited after Lock. A user who clears local browser storage
  can restart; there is no password or server-side enforcement.
- The exchange code is used to compare scores; there is NO automatic sync.
- Don't use private browsing if you want answers saved between visits.

SOURCES CONSULTED FOR QUESTION DETAILS & CHRONOLOGY:
- Home Alone 2 dialogue transcript, Script-O-Rama:
  https://www.script-o-rama.com/movie_scripts/h/home-alone-2-script-transcript.html
- Home Alone 2 film transcript, Scraps from the Loft:
  https://scrapsfromtheloft.com/movies/home-alone-2-lost-in-new-york-1992-transcript/
- National Lampoon's Christmas Vacation film transcript, Scraps from the Loft:
  https://scrapsfromtheloft.com/movies/national-lampoons-christmas-vacation-transcript/
- Christmas Vacation movie timeline:
  https://www.plotexplained.com/movie/national-lampoons-christmas-vacation/timeline/
