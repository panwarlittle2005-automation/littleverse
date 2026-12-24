# Verification record

A production build passed with Node.js 24.22.3. The full Playwright suite passed nine tests using Chromium with software WebGL. The npm dependency audit reported zero known vulnerabilities at the time of testing. These checks cover the supplied code and the initial dataset.

| Area | Checked behaviour |
| --- | --- |
| Navigation | Eight open routes, closed rooms, outer walls, central platform and diagonal room detection |
| Access | Private API rejects anonymous access, incorrect passwords and cross-origin submissions |
| Storage | Unpublished entry and PDF remain private until published and become inaccessible after removal |
| Dashboard | Owner login, entry creation, preview, publication and deletion |
| Recruiter mode | WebGL-independent profile, meeting enquiry and private inbox |
| Examples | Customer handoff and risk matrix respond to user input |
| Phone viewport | Reduced motion, touch menu, guide search, map, room access and exhibit panel |
| Fallback | When WebGL 2 is unavailable, a direct link leads to the full professional profile |
| Interactive scene | Introduction skip, movement across the atrium boundary, camera drag, CRM workstation selection, eight room teleports and passport progress |

Additional checks covered desktop and mobile screenshots, the CV download and text, the configured preview origin, and access to the production server on non-loopback addresses. The test suite runs with independent databases and no external notification API key.

Unverified environments include physical mobile devices, Safari and Firefox, production domain configuration, email delivery with a live provider and an external hosting release. There was no third-party security or accessibility audit.
