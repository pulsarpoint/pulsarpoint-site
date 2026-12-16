# PulsarPoint site implementation

The selected Pulsar layout uses a white background, straight lines, square controls, navy type and cobalt artwork. Geometric illustrations are generated at build time. Page layouts are original Astro components built for this design. The AstroWind examples guided the initial page inventory. No theme runtime or sample pages are included.

## Pages and behavior

- `/` leads with “Know your exposure.” Visitors can explore all six services, compare illustrative findings and fixes, open an example PDF, read the three-step process and contact the team.
- `/services` and six pages under `/services/` retain the original service paths with underscores. Each explains the audience, scope and deliverables and includes a finding and an expandable question.
- `/company/about_us` lists the team credentials and offices. `/company/contact_us` is the only form, with Name, Email and Message. `/company/privacy_policy` carries forward the 2023 text and includes the new contact processing description.
- Three one-page fictional reports at the original web, cloud and mobile demo paths are generated from the service examples. The archived PDFs remain private. No form gates downloads.
- Legacy company aliases redirect to their canonical pages. Removed quote and administrative URLs and missing pages return HTTP 404. The site does not migrate old submissions or the admin application.

## Verification and launch

The [README](../README.md) covers the complete local and Cloudflare workflow. Before publishing, verify all business claims, the policy and sender addresses, configure the widget and Worker secrets, confirm an authorized test message reaches the target inbox once, and check that preview indexing restrictions are removed. Production domain and DNS changes are separate.
