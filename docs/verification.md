# Verification record

The motion portfolio production build passed with Node.js 24.22.3. The Playwright suite passed nine tests in Chromium with WebGL disabled. The npm audit reported zero known vulnerabilities when checked.

| Area | Checked behaviour |
| --- | --- |
| Access | Private API rejects anonymous access, incorrect passwords and cross-origin submissions |
| Storage | Unpublished entry and PDF stay private until publication and become inaccessible after removal |
| Dashboard | Owner sign-in, entry creation, preview, publication and deletion |
| Recruiter mode | Full profile, meeting enquiry and private inbox |
| Examples | Customer handoff and risk matrix respond to user input |
| Motion | Opening transition, portrait loading, replay, Escape and CV download |
| Portfolio | Navigation anchors, experience accordion, project link and previous entry route |
| Phone viewport | Reduced motion, touch menu, search, direct contact navigation and saved preferences |
| Layout | Headline and contact controls fit 11 phone, tablet and desktop viewports |

Additional checks included desktop and mobile screenshots, the production preview origin, media responses, local network responses and owner access. Tests that modify records use a separate database and disable notifications.

Physical devices, Safari, Firefox, email delivery through a configured provider, external hosting and a custom domain have not been tested. The automated checks do not replace a third-party accessibility or security review.
