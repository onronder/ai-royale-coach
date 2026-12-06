# Remove unsupported claims and align with Supercell's Fan Content Policy

Copy, labels and share-image text only. Pricing, checkout, access and the backend stay as they are. Every text change goes into all five languages (en, tr, es, fr, pt).

## 1. Social proof
- TrustSection: remove the four stats and the testimonial carousel. If nothing is left, take the section off the landing page (Index.tsx).
- Remove landing.cta.subtitle, landing.finalCTA.subtitle and landing.hero.playerCount, plus the places that render them.
- Delete the keys that are no longer used from all five locales.

## 2. "Real-time" and "live" claims
- Hero subtitle: drop "real-time". Rename landing.features.ai.realtimeTips to "Battle tips".
- Demo teaser and demo page: "Live Preview" becomes "Interactive demo", and "live examples" becomes "interactive examples".
- Remove "incredibly accurate", the "5-step algorithm … perfect decks" line and "AI designs 8-card decks specifically to beat your opponents".
- "11 AI-Powered Features": match the count to the features actually listed on that page, or remove it if no count is reliable.
- landing.demo.difficulty.*Timeline: rewrite each one to start with "Example:" so it reads as an illustration, not a promise.

## 3. Dream Arena
- The loading line becomes "Loading top players' latest public decks..." and dreamArena.liveStep2 becomes "We load their latest public deck".
- Remove the LIVE badges (dreamArena.live, dreamArena.liveDeck).
- Shared results (youWon, youLost, iDefeated, iLostTo, ViralMatchResult, renderArenaCard) never show a real player's name. {{proName}} is replaced with "a Top 10 deck", or with the deck archetype where the app already has one.

## 4. Oracle
- "DECRYPTING ENEMY DATA..." becomes "Loading recent decks...", "Threat detected" becomes "Most played recent deck", and both "Awaiting Target Coordinates" and "Enter opponent tag…" become "Enter a player tag".
- The sentence saying the Oracle cannot reveal the next opponent stays.

## 5. Supercell disclaimer
- In all five locales, legal.supercellDisclaimer is set to the exact English sentence. The four non-English locales add a translated line after it.
- The Footer shows it. Pages that don't use the shared Footer get it too, so it appears on every page.
- renderDnaCardToCanvas and renderArenaCardToCanvas draw it as small text, wrapped, at the bottom of each image.

## 6. Terms
- legal.terms.serviceDescription.content reads "independent AI coaching service that provides training and guidance to Clash Royale players", in all five locales.
- LEGAL_UPDATED becomes 6 Dec 2026, which also changes the date shown on the Privacy page because both pages share it. LEGAL_VERSION stays as it is (see question below).

## 7. index.html
- The title "AI Royal" becomes "AI Royale".
- "real-time" is removed from the meta, OG and Twitter descriptions.

## 8. Tests (vitest)
- a. A banned-phrase scan over src/i18n/locales/*.json (help files included) and src/components/landing/**, covering the 11 phrases listed in the task.
- b. A check that every locale's legal.supercellDisclaimer contains "www.supercell.com/fan-content-policy".

## Checks
- Build passes, and the new tests plus the existing suite pass.
- In the browser: the landing page shows no stats or testimonials, the footer shows the disclaimer in all five languages, and the share images show the disclaimer with no pro player names.

## Technical notes
- Pages where the footer is missing are found by searching the routes for pages that don't import Footer.
- Canvas text uses the active locale's string, wrapped to the canvas width at about 10–12px.

## Open points (not in this task)
- LEGAL_VERSION may be tied to stored consent records, so bumping it is left to the owner.
- The page title still says "Clash Royale Coaching", which may conflict with the rule against branding as "Clash Royale". It stays as it is unless the owner asks for a change.
