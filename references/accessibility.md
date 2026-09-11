# Accessibility within each component

Use WCAG 2.2 AA as the target. Automated results are evidence about the tested pages and states; they are not certification of the entire site.

## Structure and navigation

Use semantic `header`, `nav`, `main`, and `footer` elements, a working skip link, one clear page heading, and a logical heading order. Use links for navigation and buttons for actions. A link's accessible name should describe its destination, including a different language or an external application provider when relevant.

The mobile menu must expose `aria-expanded` and `aria-controls`, remove closed links from keyboard navigation, and close on Escape or navigation. Restore focus to its trigger on Escape. Keep the menu usable at 320 px and at 200% zoom; do not depend on hover.

Use a named native modal dialog with `showModal()` for the assistant or another modal task. Verify focus enters the dialog, stays inside while it is open, and returns to the actual opener when it closes. Provide a visible close button and Escape support. Fit the dialog within `100dvh`, account for safe areas, and keep its composer and close control reachable when the mobile keyboard appears. Floating chat and application buttons must not cover form fields, captions, footer links, or other controls.

## Forms, feedback, and motion

Every input needs a visible label. Use appropriate input types and autocomplete values; keep mobile text inputs at least 16 px. Explain required fields and connect errors with `aria-describedby`. During a request, prevent duplicate submissions and expose the busy state. An error alert must preserve the draft and identify how to recover. An accepted state should announce and, where appropriate, focus the backend-confirmed result. Do not use color alone to communicate validity or status.

Measure contrast using the actual configured colors in default, hover, focus, disabled, loading, and error states, including dark panels and image overlays. Maintain a visible focus indicator with sufficient separation from the control. Text must remain readable during animation. Respect `prefers-reduced-motion`; provide a pause control for continuous motion and useful content when animation, WebGL, or JavaScript is unavailable.

## Media and acceptance

Decorative architecture uses empty alt text or `aria-hidden`. A headshot's alt text identifies the configured person; missing headshots do not justify a substitute person's image. Approved videos need native controls, a correctly labeled caption language, and loadable caption tracks. Inspect actual playback and caption timing. The reference replaced vendor video UI after measured accessibility failures; adopting native controls does not eliminate the need to test.

Check keyboard completion of every inquiry path, focus order and restoration, announcements, 320/390/760/1536 px layouts, 200% zoom, long professional names, and Spanish copy. Combine axe with manual keyboard and visual inspection. See [testing.md](testing.md) for release evidence and how to report unexecuted checks.

Do not fade semantic text through low-contrast opacity states. The starter moves hero copy while retaining full text contrast; decorative art may reveal separately. Test during motion as well as after it settles. Chat dismissal restores the actual opener, and mobile-menu Escape must work when focus remains on the toggle.
