# Lazy user upsert from verified Clerk JWTs instead of webhooks

Clerk normally syncs users via webhooks (`user.created`), which requires a publicly reachable endpoint and ngrok tunneling during local development. Instead, QueryDesk lazily upserts the `User` row on the first authenticated backend request using the verified Clerk JWT claims (`sub` / email), keeping local setup zero-config while guaranteeing a `User` record exists before any project or source query runs.
