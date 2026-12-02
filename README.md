# DiscoverKeys

A React + TypeScript + Vite pitch prototype built with Astryx 0.7.17. Explore campus partnership opportunities and portfolios, follow a sample inquiry, and see the agreement and feedback that come from a collaboration.

## Run locally

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Node 22.13 or later is required by Astryx.

```sh
npm run build
npm run preview
```

## Demo behavior

Choose **Get Started** to open Claudia Alves’s student organization workspace or Cynthia Ethans’s company workspace. Use **Switch profile** in the navigation to change perspectives. Each workspace keeps its own browser-local records. Opportunity posts are visible from both workspaces in the same browser. Incoming inquiries are sample scenarios, and the **Demo status** control simulates progress.

Requests, messages, portfolio outcomes, reviews, and ratings illustrate the prototype. Documents are text records with local status and download. Membership shows proposed offers and stores a plan preference. **Membership → Reset workspace** restores the current persona’s samples and clears its locally posted opportunities after confirmation.

The introduction links to **Log in** and **Sign up**. Use a fictional `.test` email and a made-up password. Login opens the student profile by default and the company profile for `cynthia@example.test` or the email saved through company sign-up. **Remember me** saves the fictional email only. The password reset screen sends no email. **Try the demo** opens the persona chooser directly.

The landing photograph is reused from page 1 of the supplied Canva wireframe export, `DISCOVER KEYS MVP.pdf`, and encoded as WebP. Sample programs and outcomes expand on the supplied names, scopes, and ratings. Dashboard counts follow the current workspace records.

## References

- [Canva prototype](https://www.canva.com/design/DAHZTqsZ660/-b7y6MPSkvs3KHqBvPZr1g/edit)
- [MVP project plans](https://docs.google.com/document/d/1JteN-1EDOp_OcT_NHjbl9r0E0WyGzXVDUp22eFgYxyo/edit?tab=t.pmwjmv79c707)
- [Collect UI filter-stack motion reference](https://cdn.collectui.com/amplify_video/2126560082620268544/vid/avc1/1256x1256/C0IT5La2FO_o8RZr-optimized.mp4)

The MVP brief includes profiles, initial collaboration contact, messaging, industry filters, reviews and document management. Integrated partnership payments, Jira-like project management and job seeking remain out of scope.

## Implementation

- `src/App.tsx`: responsive application and demo forms
- `src/data.ts`: Canva sample records and local persistence
- `src/styles.ts`: token-based StyleX layout and reduced-motion-aware filter animation
- `src/astryx-themes.js`: Astryx-generated theme registry
- `themes/discoverkeys/`: editable theme source and generated palette
- `src/template-reference.tsx`: scaffolded Astryx table-filter reference; the app retains its header/content/detail-region frame
- `PRODUCT.md`: confirmed product scope
- `.impeccable/direction.md`: approved directory direction

All changes are local until the owner explicitly approves pushing to GitHub. The repository is registered in GitHub Desktop for local iteration.
