import { ExperienceRoot } from '@/components/experience/ExperienceRoot';

// The experience is entirely client-side now.
//
// This used to be an async Server Component that fetched employees, projects and
// technologies from the NestJS API and handed them down as `initialData`. There is no
// server to fetch from: the data comes from a workbook the user imports in the browser, so
// the bootstrap lives in ExperienceRoot, which restores the last session from IndexedDB or
// shows the import prompt.
export default function ExperiencePage() {
  return <ExperienceRoot />;
}
