# Pass Trace · The 10:03 Request

A beginner lab about how websites remember a sign-in. Students follow Priya through a fictional bookshop and investigate two different outcomes after logout. Allow roughly 60–90 minutes for independent practice and discussion. There is no countdown.

Each of the 12 missions includes a short lesson, simulated records, two checks and a CTF flag hidden in a record. Students can retry freely. Completing the investigation unlocks a printable certificate that can be saved as a PDF.

## Run or publish

Open index.html locally, or upload index.html, style.css, missions.js and app.js together inside the Login Lifecycle Lab folder on GitHub Pages. There is no build step or account. The fonts are optional and have system fallbacks. Progress is stored in the current browser where local storage is available.

The console operates on fixed fictional records. The JWT inspector decodes the two readable sections of its built-in sample. Its signature section is a teaching placeholder. All verification responses in the console are supplied examples.

## Instructor discussion

Ask students which evidence explains the 401 and 200 after logout, which information remains unknown, and which design change would meet a requirement for immediate invalidation. The investigation uses different record IDs for the web session and API access token so students must connect the decision to the system that made it.

