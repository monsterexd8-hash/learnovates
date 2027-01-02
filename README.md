# Learnovates website

Static, responsive education-guidance website built with HTML, CSS and vanilla JavaScript. No build step is required: serve this folder from any static web host.

## Before launch

- Review the content and confirm all four draft statistics in `js/config.js`. They are shown as draft figures until approved.
- Add the confirmed WhatsApp business number with its country calling code, using digits only. Until configured, the enquiry form validates fields but deliberately does not pretend an enquiry was delivered.
- Add a verified public email, phone and any confirmed social profile URLs in `js/config.js`.
- Add only verified institution data to the `universities` array. The college directory intentionally shows no listings while that array is empty.
- Replace the clearly labeled illustrative testimonial and editorial preview content with verified student feedback and reviewed articles, or remove those sections.
- Complete and approve the draft Privacy Policy and Terms & Conditions for the organisation and its actual data handling.
- Review all course, college, admission, fee, recognition and regulatory details with the appropriate official sources.

The enquiry form has no backend. Once a WhatsApp number is configured, it opens a prefilled WhatsApp message for the visitor to review and send; this is not a silent form submission or a stored enquiry. For server-side lead capture, connect the form to an approved backend or form provider and update the privacy notice accordingly.

## Run locally

Open `index.html` directly or start a static server in this folder, for example:

```sh
npx serve .
```

Photography, Google Fonts and Bootstrap Icons are loaded from external CDNs. Replace or self-host them if a fully self-contained deployment is required.
