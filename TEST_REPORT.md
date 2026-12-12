# Online verification

- The server uses fixed 90 Hz simulation steps, an authoritative epoch per transition and periodic snapshots. Only seven action bits from each assigned seat are accepted. Clients do not send positions, puzzle results or checkpoint locations.
- npm test replays all seven chapters on all three difficulties through the shared server engine. These are deterministic recorded controls, not 21 human internet sessions.
- A separate Socket.IO integration test uses multiple actual connections for joining, third-player rejection, room isolation, input authority, checkpoint agreement, retry, signed resume and invalid token rejection. Controlled test fixtures put players at a gate and a dock, and set damage and shutdown to isolate those transitions. The paired gate, docking and move to chapter two require events from the clients.
- The Edge test uses two isolated browser contexts with English and Russian interfaces, an invitation link, role separation, simultaneous movement and jumps, a real Baku checkpoint, shared pause, retry, reload with a reserved seat, resume and leave. The first tests also covered direct code entry. Browser actions use keyboard and mouse events rather than character teleportation.
- The live endpoint is on Render in Frankfurt. Automated clients share a test machine. Independent household networks, every firewall, mobile controls, large load and a full seven-chapter two-human session have not been tested. No production uptime or latency guarantee. Free hosting may spin down.
- Review the inherited soundtrack rights notes before further commercial redistribution. The historical audio and synthesized cues were retained as supplied.

