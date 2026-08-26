import { deriveReadiness } from './readiness';

// Guards the grounding policy AFTER the scope pivot: TWO hold conditions — delivery
// failure (Delayed status, or health below the floor) and an empty team — and nothing
// else. The empty-team rule came in with project creation, because a new project starts
// unstaffed and must not derive as flyable.
//
// The technology-lifecycle rules that used to live here (end-of-life grounds, approaching
// or deprecated sends to review) are deliberately gone: the product no longer presents
// technology as something to be modernised. The last test below is the regression guard
// for exactly that, because it is the change most likely to be reintroduced by accident.

const noGap = { level: 'none' as const, missing: [] };
const wideGap = {
  level: 'significant' as const,
  missing: [{ skill: 'Security' }, { skill: 'AWS' }],
};

describe('deriveReadiness', () => {
  it('holds an unstaffed project with a non-clearable crew reason', () => {
    const readiness = deriveReadiness({
      status: 'Planning',
      completionPct: 0,
      healthScore: 1,
      teamSize: 0,
      skillGap: noGap,
    });

    expect(readiness.level).toBe('hold');
    expect(readiness.clearable).toBe(false);
    expect(readiness.reasons).toContain(
      'No crew assigned — assignment required',
    );
  });

  it('derives ready for a staffed, healthy project whose team covers the stack', () => {
    const readiness = deriveReadiness({
      status: 'OnTrack',
      completionPct: 60,
      healthScore: 1,
      teamSize: 3,
      skillGap: noGap,
    });

    expect(readiness.level).toBe('ready');
    expect(readiness.clearable).toBe(false);
  });

  it('still holds a staffed but delayed project', () => {
    const readiness = deriveReadiness({
      status: 'Delayed',
      completionPct: 40,
      healthScore: 0.8,
      teamSize: 4,
      skillGap: noGap,
    });

    expect(readiness.level).toBe('hold');
    expect(readiness.reasons).toContain('Delivery is delayed');
    expect(readiness.reasons).not.toContain(
      'No crew assigned — assignment required',
    );
  });

  it('never grounds on delivery health, however low — the rule was removed', () => {
    // REGRESSION GUARD, the same shape as the technology-lifecycle one below. healthScore
    // used to hold a project below a 0.45 floor with a "Delivery health N%" reason; the
    // user removed the function outright. The column survives for analytics, but a low
    // score must neither ground a project nor surface in any reason string.
    const readiness = deriveReadiness({
      status: 'OnTrack',
      completionPct: 50,
      healthScore: 0.2,
      teamSize: 3,
      skillGap: noGap,
    });

    expect(readiness.level).toBe('ready');
    expect(readiness.reasons.join(' ')).not.toMatch(/delivery health/i);
  });

  it('treats a missing health score as neutral', () => {
    // healthScore is nullable until the first AI batch runs, and (since the rule's
    // removal) unread either way — a null must never change the answer.
    const readiness = deriveReadiness({
      status: 'OnTrack',
      completionPct: 30,
      healthScore: null,
      teamSize: 2,
      skillGap: noGap,
    });

    expect(readiness.level).toBe('ready');
  });

  it('sends a skill gap to review but never grounds on it, however wide', () => {
    const readiness = deriveReadiness({
      status: 'OnTrack',
      completionPct: 60,
      healthScore: 1,
      teamSize: 2,
      skillGap: wideGap,
    });

    expect(readiness.level).toBe('review');
    expect(readiness.clearable).toBe(true);
    expect(readiness.reasons.join(' ')).toContain('Security');
  });

  it('REGRESSION: technology lifecycle no longer affects readiness at all', () => {
    // Before the scope pivot an end-of-life dependency held this project outright. The
    // input no longer carries technologies, and a healthy staffed project on any stack
    // whatsoever must now derive ready. If someone reintroduces a lifecycle rule, this
    // fails.
    const readiness = deriveReadiness({
      status: 'OnTrack',
      completionPct: 65,
      healthScore: 0.9,
      teamSize: 3,
      skillGap: noGap,
    });

    expect(readiness.level).toBe('ready');
    expect(readiness.reasons.join(' ')).not.toMatch(
      /end.of.life|deprecated|upgrade/i,
    );
  });
});
