# RevoLanding

This checkout contains the deployable static site at repository root. The original local authoring tree lives in ../../landing-page/site/. Compare both trees before transferring changes. Check mobile RTL, navigation, WhatsApp configuration and client routes.

From `C:/Re`, preview deployment changes with `python landing-page/tools/sync-to-deploy.py`.
After reviewing the list, copy with `python landing-page/tools/sync-to-deploy.py --apply`. Append exact site-relative paths to apply a subset. This copies files into the checkout for review. Commit and deploy according to the repository policy.
