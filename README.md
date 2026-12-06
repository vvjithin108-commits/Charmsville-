# Charmsville website

A responsive static website built with HTML, CSS and vanilla JavaScript. It is suitable for deployment on Vercel or another static host; no build step or backend is required.

## Run locally

Open `index.html` in a browser or serve this folder with a static web server. The enquiry form validates its required fields and opens a WhatsApp message addressed to **+91 98464 47440**. The visitor reviews and sends the message in WhatsApp; the site does not claim that it was sent.

## Before launch: domain and search setup

The current canonical URLs, social URLs, JSON-LD URLs, `robots.txt`, and `sitemap.xml` use the reserved placeholder domain `https://charmsville.example/`. After the client confirms the final domain:

1. Replace every `https://charmsville.example` placeholder in all six HTML files, `robots.txt`, and `sitemap.xml` with the final HTTPS domain.
2. Check the canonical, Open Graph, Twitter image, and structured data URLs on each page after replacement.
3. Submit the final `/sitemap.xml` URL in Google Search Console.
4. Add the client's Google Business Profile URL here when supplied: **Google Business Profile: [add client URL]**. Keep its name, address and phone details consistent with the website. This site does not modify the profile.
5. Add Google Search Console verification after the client supplies the verification method or token.
6. Add analytics only if requested by the client and the relevant measurement ID is supplied.

## Cookie consent and privacy

The consent banner stores necessary, analytics, and advertising preferences in browser `localStorage` and remembers them across pages. No analytics or advertising integrations are currently configured, so accepting optional categories does not load any tracking scripts. The existing third-party services are the Google Maps embed, Google Fonts requests, and the WhatsApp enquiry link.

Before publishing `privacy.html`, the business owner must complete its marked placeholders, including the hosting/logging details, retention period, security safeguards, privacy contact email, request process, and relevant third-party privacy links. Confirm the policy contents for the actual hosting and enquiry-handling practices.

The supplied interior and furniture visuals are treated as illustrative, not confirmed products, completed projects, or photographs of Charmsville's factory/showroom. Confirm imagery before representing it as actual work.
