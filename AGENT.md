# Building notes for this entry

This file records how the entry for `boost-x-daily-20261207-2000` — "Boost make.fun's
newest posts on X", the 7 December 2026, 20:00 UTC edition — came together, so a
reviewer can retrace every step.

## The four drafts

The entrant's own agent wrote one draft per pool post. Each draft answers its pool
post's own topic — Orion AI, ArtCraft, GainFrame, 3AK Sprinting in turn — and every
draft names @makefunai and carries the entrant's play code,
`makefun-amber-cinnamon-waffle`.

## Picking the pool posts

The pool was taken from @makefunai's newest standalone posts sitting at or above the
pool floor, status 2129538928789303646. Posts that reply to other accounts are
outside the pool, so they were left out.

## Posting

The account owner put up all four quote posts himself, from his own phone, on his
own X account (@ahmadsubhan_), and liked each of the four pool posts from that same
account. Going live on the evening of 7 December left about 32 hours for organic
engagement to build up before entries close at 03:00 WIB on 9 December.

## Checking the live posts

Each live post was read back through FxTwitter's public API and matched against the
record in `POSTS.json`: author, quote target, wording and play code were all
confirmed.

## Submitting

The repository is bundled and submitted using the make.fun kit CLI.

## One source of truth

`POSTS.json` is the single record the other files describe. `README.md`, `main.ts`
and this file all point at the same four posts, so the documents cannot drift apart
from each other.
