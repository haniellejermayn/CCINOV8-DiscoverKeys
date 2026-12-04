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

`npm test` runs the collaboration action-priority and saved-state migration checks.
The build includes TypeScript checking. There is no separate lint configuration.

## Demo behavior

On the introduction, choose **Student organization** or **Company** to see what each side can gain, then **Make it happen!** to open Claudia Alves’s student organization workspace or Cynthia Ethans’s company workspace. The benefits describe the intended value of the platform, not guaranteed outcomes. Use **Switch profile** in the navigation to change perspectives. Each workspace keeps its own browser-local records. Opportunity posts are visible from both workspaces in the same browser. Incoming inquiries are sample scenarios, and the **Demo status** control simulates progress.

Requests, messages, portfolio outcomes, reviews, and ratings illustrate the prototype. Documents are text records with local status and download. Membership shows proposed offers and stores a plan preference. **Membership → Reset workspace** restores the current persona’s samples and clears its locally posted opportunities after confirmation.

The introduction links to **Log in** and **Sign up**. Use a fictional `.test` email and a made-up password. Login opens the student profile by default and the company profile for `cynthia@example.test` or the email saved through company sign-up. **Remember me** saves the fictional email only. The password reset screen sends no email. **Try the demo** opens the persona chooser directly.

Sample programs and outcomes expand on the supplied names, scopes, and ratings. Dashboard counts follow the current workspace records.

## Landing photography

The landing page bundles cropped, optimized WebP photographs in `src/landing-photos/` and shows them in two slow vertical rails beside the main content, with a pause control. The rails stay still when the system asks for reduced motion and hide on narrow screens. They illustrate campus and workplace collaboration. The source licenses allow reuse and modification.

| Asset                  | Photographer and source                                                                                                     | License                                   |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `campus-project.webp`  | [George Pak](https://www.pexels.com/photo/a-group-of-students-studying-7972312/)                                            | [Pexels](https://www.pexels.com/license/) |
| `hackathon.webp`       | [Alex Kotliarskyi](https://unsplash.com/photos/man-typing-on-laptop-in-workspace-ourQHRTE2IM)                               | [Unsplash](https://unsplash.com/license)  |
| `design-workshop.webp` | [Ketut Subiyanto](https://www.pexels.com/photo/a-meeting-in-the-office-4623479/)                                            | [Pexels](https://www.pexels.com/license/) |
| `workshop-event.webp`  | [Viridiana Rivera](https://www.pexels.com/photo/interactive-workshop-in-modern-conference-room-28683737/)                   | [Pexels](https://www.pexels.com/license/) |
| `peer-mentoring.webp`  | [Kampus Production](https://www.pexels.com/photo/group-of-diverse-students-doing-research-on-laptops-with-teacher-5940833/) | [Pexels](https://www.pexels.com/license/) |
| `team-planning.webp`   | [Kampus Production](https://www.pexels.com/photo/a-group-of-business-people-in-a-meeting-8636606/)                          | [Pexels](https://www.pexels.com/license/) |

## References

- [Canva prototype](https://www.canva.com/design/DAHZTqsZ660/-b7y6MPSkvs3KHqBvPZr1g/edit)
- [MVP project plans](https://docs.google.com/document/d/1JteN-1EDOp_OcT_NHjbl9r0E0WyGzXVDUp22eFgYxyo/edit?tab=t.pmwjmv79c707)
- [Collect UI filter-stack motion reference](https://cdn.collectui.com/amplify_video/2126560082620268544/vid/avc1/1256x1256/C0IT5La2FO_o8RZr-optimized.mp4)

The MVP brief includes profiles, initial collaboration contact, messaging, industry filters, reviews and document management. Integrated partnership payments, Jira-like project management and job seeking remain out of scope.

## Implementation

- `src/App.tsx`: responsive application and demo forms
- `src/data.ts`: Canva sample records and local persistence
- `src/CollaborationsWorkspace.tsx`: status-based master-detail workspace and container-measured filter tabs
- `src/collaborationStyles.ts`: collaboration presentation using the existing workspace theme tokens
- `src/collaborationLogic.ts`: shared Dashboard/Collaborations filters, review predicates and oldest-action-first sorting
- `src/styles.ts`: token-based StyleX layout and reduced-motion-aware filter animation
- `src/astryx-themes.js`: Astryx-generated theme registry
- `themes/discoverkeys/`: editable theme source and generated palette
- `src/template-reference.tsx`: scaffolded Astryx table-filter reference; the app retains its header/content/detail-region frame
- `PRODUCT.md`: confirmed product scope
- `.impeccable/direction.md`: approved directory direction

All changes are local until the owner explicitly approves pushing to GitHub. The repository is registered in GitHub Desktop for local iteration.

## Collaborations refinement

The approved V2 reference is implemented with Astryx Layout, Text, Button and
Selector components and Lucide icons. The application shell and existing local
workflows remain in place. Status values remain `Pending Review`,
`Under Partner Review`, `Accepted` and `Completed`; the second displays as
“Awaiting partner” on Collaborations. A pending inquiry needs the current user's
review only when it is incoming. The status selector remains an explicitly labeled
**Demo status** simulator, not a partner approval control.

Both the Dashboard and Collaborations prioritize incoming review actions, linked
documents in review, other pending inquiries, accepted work, then completed work.
Within a priority, the oldest recorded action leads, with stable input order for
ties and missing timestamps placed last. As on the existing Dashboard, every
document `In review` is actionable in this demo: there is no reviewer/assignee
field. `Doc.collaborationId` optionally links a document to a specific collaboration;
known sample documents are backfilled on loading saved workspaces without replacing
saved content. Unlinked documents remain in the Dashboard's Documents tasks but
do not raise a particular collaboration's priority just because its partner matches.

The normal filter bar has five tabs. Dashboard grouped links such as **Current**
and **Needs my review** temporarily add their exact selected group as a sixth tab.
Tabs collapse inactive labels from right to left based on measured container width,
retain icons and counts, and support arrow/Home/End keys and horizontal scrolling.
Partnership facts come only from stored program/scope text; optional facts are
omitted when absent. The progress indicator summarizes existing states; it does
not add workflow states. Completed records keep their outcome and feedback actions.
