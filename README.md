# DiscoverKeys

A React + TypeScript + Vite demo built with Astryx 0.7.17. Discover student organization and company partners, create collaboration requests, keep local conversations, manage document text and write reviews.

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

Changes are stored in this browser's localStorage (`discoverkeys-demo-v1`). Requests, messages and reviews are **not sent to real partners**. Account screens demonstrate local profiles without collecting passwords or implementing authentication. Document management stores and downloads text; it does not upload or digitally sign real MOAs. Membership is an unpriced preview with no payment processing. Membership → Reset demo data restores the original samples after confirmation.

Names, organization descriptions, visible trust scores, collaboration programs and scopes come from the supplied Canva prototype. Extra demo fields are illustrative. The dashboard's initial aggregate figures are reference figures, rather than an assertion about actual activity. The November 20 deadline is preserved as the Canva sample date.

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
