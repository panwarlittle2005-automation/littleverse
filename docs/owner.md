# Owner handbook

Sign in at `/admin` with the password from the owner setup command. The session lasts eight hours and lives in an HTTP-only cookie. Sign out on shared devices. If you lose access, run `npm run owner` on the server in the application directory with the same storage environment. This resets the password and invalidates every session.

## First review

1. Open **Profile** and review the headline, location, summary, career interests, site name, homepage introduction and disciplines. Separate disciplines with a middle dot. Only enter an email or social URL you intend to publish.
2. Use **Media library** to add your own portraits and CV. Choose the homepage portrait, About portrait and CV in **Profile**. Transparent portrait images work best against the orange sunburst and lilac print. The site uses the other image as a fallback when one slot is empty. Clearing both removes both from the layout. The default CV is generated from the published profile and selected professional entries. It omits planned credentials and private contact details. Review it before sending it to an employer. Upload an approved PDF if you want exact typography, additional scripts or a custom layout.
3. Review each section in **Sections**. You can rename it, change the introduction or colour, and hide it. Hiding a section also hides its entries, direct pages and its exclusive attachments. The Work and Experience sections also populate the homepage.
4. Preview the public website in a separate signed-out browser. Check the public profile, PDF, evidence links and individual sections.

## Publishing

In **Entries**, search, filter or create an entry. Choose the section, content type, title and a unique lowercase URL slug. Complete the summary and details. The toolbar formats selected text. Supported Markdown includes headings, lists, bold, emphasis and HTTPS links. Add supporting links and files separately if desired.

Use the **Project** type for case studies and the **Certification** type for credentials. Add an issuer, status, dates, credential ID, skills and an HTTPS verification link as appropriate. Confirm completion before claiming a credential. Use the **FAQ** type to add search-only questions and answers. The guide indexes the title, summary, details, type, section, status and tags. Use the fields of the **Research**, **Education**, **Experience**, **Leadership**, **Skill** and **Achievement** types to build out the profile.

The lowest display order appears first. The homepage uses this order for projects and experience. Use **Preview** before ticking **Published**. Saving an unpublished entry keeps it private. Clearing the flag on a live record removes it from the public site. Saving updates new page requests immediately. Visitors with the page already open can reload to pick up changes. Changing a slug changes its direct URL.

**Media library** accepts JPEG, PNG, WebP and PDF files up to 8 MB each. Images are re-encoded and reduced to at most 1800 pixels on either side. The first image on a project entry is its cover. Only upload documents you trust. PDFs are served as downloads and are not scanned for malware. A file linked from any published record or the public profile is public, even if it also appears in a draft. Remove all links before deleting a file. Deletion is permanent.

## Inbox and analytics

The inbox stores opportunities, meeting requests and other enquiries. Reply from your usual email application. Delete records once no longer needed and document an appropriate retention policy before opening to the public. Optional email notifications contain the topic and a reminder to open the inbox.

Statistics are disabled by default for each visitor. Visitors can opt in under Preferences in the footer. Turning off analytics in Profile stops accepting events. Counts are aggregated by device class and page or entry. Duration is measured on page exit. Page loads, repeat visits and button interactions are not unique people. Enquiry totals count records remaining in the inbox.
