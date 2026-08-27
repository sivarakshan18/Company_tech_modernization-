/**
 * Presentation constants for team capability.
 *
 * The DECISIONS live on the API — `src/projects/skill-gap.ts` and `src/projects/velocity.ts`
 * — and what lives here is only how they read on screen. That split is the same one the HUD
 * already follows for readiness, and it exists because two implementations of one judgement
 * drift apart.
 *
 * This file replaced the technology-risk half of `lib/hud/intelligence.ts`. The product no
 * longer presents technology as something to be modernised, so lifecycle labels and colours
 * went with it; what a project needs to know is whether it has the right people.
 *
 * SCOPE CHANGE. Execution velocity went the same way, at the user's request: `velocityColor`
 * is deleted along with the Overview's Project health card, its Risk row (`deliveryRisk`,
 * `RiskBand`, `RISK_COLOR` — a relabel of readiness and status that existed only to sit
 * beside the velocity bar) and the Metrics tab's velocity blocks. `lib/data/derive/velocity.ts`
 * still derives the score and it still sets an aircraft's speed on its route; no panel
 * reports it.
 *
 * SCOPE CHANGE. The skill-gap half went the same way, at the user's request: `SKILL_GAP_LABEL`
 * and `SKILL_GAP_COLOR` are deleted and no screen reports a project's coverage percentage,
 * its gap level or its missing skills. The API still derives all three and still weighs them
 * when it decides readiness — nothing about which aircraft may fly has changed — but the
 * vocabulary is gone from the interface. `getReadiness` in lib/hud/readiness.ts is what keeps
 * it out of the reason strings.
 */

/**
 * At or above this proficiency a skill counts as genuinely covered.
 *
 * MUST match `PROFICIENT_AT` in lib/data/derive/skillGap.ts. It survived the
 * skill-gap removal because it is not a gap REPORT: the Team and Technology tabs use it to say
 * which crew member is relevant to a stack and whether a technology has anyone behind it,
 * which is a staffing aid rather than a score against the project.
 */
export const PROFICIENT_AT = 3;
