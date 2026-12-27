# The mentalist's deck

A mentalism course as a deck of cards: 65 lessons in five suits and a Joker, practice drills, sets, a show log and a script coach.

- `lessons-*.js`: the lessons, one file per suit. Each has an id (`s1` to `s13`, then `h`, `d`, `c`, `x`, and `jk` for the Joker). Never change an id: saved progress hangs on it. Tasks (`do`) are saved by position, so add new ones at the end.
- `drills.js`: practice tools. `store.js`: saving. `app.js`: screens. `style.css`: look.
- `videos.js` is written by `python3 build-videos.py`, which also checks that every video is still live.
- Run `node check.js` after any edit. It checks the structure and the maths in the lessons.
- `config.js` and `SETUP-LOGIN.md`: email and password login for the website version. `firestore.rules` keeps each person's progress private.
- `index.html` also opens straight from disk; progress is then kept in that browser only and the coach is off.
