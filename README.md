# Split Reality • The Caucasus Journey Online

[Play in your browser](https://split-reality-online.onrender.com) · [Render dashboard](https://dashboard.render.com/web/srv-dceqmul9fdbs73fvo53g)

Use Edge or Chrome on two computers with WebGL 2 and keyboards. The server runs on Render. Neither computer needs to run a server or install an executable. A free service can take about a minute to wake after 15 minutes without traffic.

## Play together
1. Select AZ, EN or RU. In Settings, the host can select difficulty before creating the room.
2. Choose Play online and Create room. The host controls Blue. Copy the invitation or send the seven-character code privately.
3. The other player opens the link and chooses Join room, or opens Play online and enters the code. Joining starts the cinematic.
4. Each player sees both views and can move only their own robot. Remapping is local. H requests a hint. Escape pauses both players. Either player can resume, restart, retry or advance the team. Leaving for the main menu closes the room for both players.

|Action|Blue, host|Orange, guest|
|---|---|---|
|Move|W A S D|Arrows|
|Jump|Space|Right Ctrl|
|Interact and revive|F|Enter|
|Ability|Q|Right Shift|

For two players at one keyboard choose Local journey. Original puzzles, seven chapters, settings, film, art, audio and post-game journal remain in the WebGL client. See HOW_TO_PLAY.md for puzzle controls.

## Rooms and saves
Each code admits one guest. A link grants that seat until someone joins. No accounts or matchmaking. Each session receives a separate random reconnect ticket kept in sessionStorage. A dropped connection pauses the game. Reconnect in the same tab within three minutes, then resume. If a tab reloads, open Play online and choose Reconnecting. The lobby expires after 15 minutes. Active rooms are memory-only, bounded to 16, and removed after an hour without inputs. Restarting a service ends its rooms.

After each objective both browsers store the latest server-signed checkpoint. Choose Host from last checkpoint and share the new code. The new host controls Blue. New online sessions replace this browser's previous online checkpoint. Local progress is separate. Clearing browser storage removes that browser's saves. The server has no database. CHECKPOINT_SECRET must remain stable for continuation after restarts. If omitted, the fallback lasts only until the process restarts. Never commit the secret.

## Deployment
The private repository is https://github.com/aytajshakarzade/split-reality-online. Its main branch deploys automatically to the existing single Render Node web service. Do not create a second service for ordinary updates.

For a separate installation, push the ZIP contents at the root of a GitHub repository. Authorize Render for the private repository. In Render choose New Blueprint, select the repository and review render.yaml. It requests one free Frankfurt web service with a generated checkpoint secret. Use a different name if the current name is taken. For manual setup use Node 24, build with npm ci --include=dev && npm run build, start with node server.js and set a private random CHECKPOINT_SECRET. Render supplies PORT. GET /healthz returns readiness. Serve HTTPS and WebSockets from the same origin. Keep one instance because the simulation and room seats are in memory.

## Development and tests
For developers only, install Node 24 and run npm ci, npm run build, npm test and npm start. The server listens on PORT or 3000. The build generates public/journey.js and engine.cjs from the same gameplay sources. Only public/ is served. Original licensed textures are in textures.js. The executable and test hooks are excluded.

Run npm run browser with Edge installed for two isolated browser contexts against a temporary server. Alternatively run node test/browser.cjs https://split-reality-online.onrender.com to exercise a disposable public room. Set BROWSER_CHANNEL to a compatible installed Playwright Chromium channel if needed.

See TEST_REPORT.md for test scope and limitations. See ASSET_LICENSES.md, MUSIC_CREDITS.md and GEOGRAPHIC_REFERENCES.md for attribution and source information.

