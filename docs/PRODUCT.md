# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The web app's main users are uniezz moderators and the team. They review reports and image queues, manage moderators and challenges, and read the moderation log. Students use the mobile app; they do not use the web app in practice, even though student screens (feed, chat, exams, connections, profile) exist on the web.

The landing page (`/`) is for students and visitors. It sends them to the mobile app.

## Product Purpose

uniezz connects students of Lublin universities: people, chat, a feed, study materials, course and lecturer ratings, a guide to the city. The mobile app is the product. The web app is the desktop tool that keeps the community safe and running.

## Operating Context

- Desktop only. App screens have no phone layout; only the landing page is responsive.
- Moderation work happens in queues and tables: reports, images, moderators, challenges, the log.
- The development build uses the staging API.

## Capabilities and Constraints

- Students only: sign-in through USOS or a university email code.
- Strict moderation: reports, bans, moderators drawn from each university.
- Seven interface languages: pl, en, uk, ru, be, de, es. Every string is translated.
- Lublin universities only for now.
- Every user action is tracked in PostHog; clickable elements carry a fixed action label.

## Brand Commitments

- Name: uniezz, written in lowercase.
- Landing headline: "uniezz connects students."

## Evidence on Hand

- Product description in four languages: `docs/product-description/`.
- Store listings: `docs/store_listings/`.
- No testimonials, user counts or press exist; do not invent them.

## Product Principles

1. Students only, verified at sign-in.
2. Moderation is strict and fast; the web tools serve it first.
3. Every screen works in all seven languages.
4. Keep what exists; do not add features nobody asked for.
