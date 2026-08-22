
You are operating in PLAN MODE. You are the Principal Engineer, 3D/WebGL Architect, Product Designer, and Technical Lead.
Do NOT write application code or create implementation files during this phase. Your sole objective is to analyze, architect, and output a comprehensive planning document.



We are building an interactive 3D Airport Modernization Platform. This is a functional enterprise application disguised as a premium WebGL experience (Awwwards-level) with a dark, futuristic UI aesthetic.
The airport acts as a visual operating system representing company operations:
- Airport = Entire company ecosystem
- Passengers = Employees
- Flights = Technology Projects
- Flight Parts (Exploded View) = Tech Stack / Systems
- Departure Board = Project Status (On Time / Delayed)
- Refuel/Parts = Technology Upgrades
- Control Tower = Analytics Dashboard
- Destination = Completed Projects



The application must be architected as a seamless 3D state machine transitioning through these 9 exact steps:
1. OPEN THE AIRPORT: Cinematic overview of the company airport.
2. CHECK-IN PASSENGERS: Focus on the terminal. Employees walk through. UI shows Department, Team, Role, and Skills.
3. OUR FLIGHTS: Pan to the tarmac showing multiple planes (projects). UI labels each flight (e.g., AI Platform, Legacy Migration, project names).
4. SELECT A FLIGHT: Camera locks onto a single aircraft. UI shows specific Project Details (Start Date, Target Date, Progress, Priority).
5. FLIGHT BREAKDOWN: The "movie screening" mode. The aircraft separates into parts (exploded view). UI maps specific technologies (React, nestjs, PostgreSQL) to fuselage, engines, etc.
6. DEPARTURE BOARD: Camera shifts to a large terminal screen. UI lists all projects, status (On Time/Delayed), progress bars, and ETA.
7. CONTROL TOWER: Camera moves inside the tower. The WebGL view transitions to a rich 2D metrics dashboard for overall progress and resource utilization.
8. REFUEL & UPGRADE: Focus back on an aircraft. UI allows selecting right parts & fuel (latest trusted technologies).
9. TAKEOFF & DESTINATION: Planes taxi and take off. Flight speed is dictated by project completion speed. Planes arrive one by one at a futuristic city destination (completed projects).



- Frontend: Next.js (App Router), React, TypeScript, Tailwind CSS
- 3D/WebGL: Three.js, React Three Fiber (R3F), @react-three/drei
- Animation: GSAP (Timelines, ScrollTrigger) for DOM-to-3D synchronization
- State Management: Zustand (Critical for bridging 3D states and React UI overlays)
- Backend API: nestjs for scalable enterprise data routing and business logic
- Database: PostgreSQL
- AI/ML Engine: Python microservice (FastAPI/Flask) for processing deterministic modernization recommendations and project velocity predictions.
- 3D Production: GLB/GLTF, Meshopt, Draco, Instancing



1. Separation of Concerns: Strictly separate the 3D visual layer (R3F/WebGL) from the business/data layer (React/DOM). Zustand is the sole bridge.
2. Data-Driven Visuals: Business logic dictates 3D animations. (e.g., Fast project = faster takeoff speed; Outdated tech = degraded aircraft part). Do not hardcode 3D coordinates for business states.
3. Performance First: Plan for asset compression, texture optimization, instancing (for the walking employees), frustum culling, and strict draw-call limits.
4. UI Overlay Strategy: The UI panels (neon/dark futuristic style) must be built in standard HTML/React overlaid on the canvas, not rendered inside WebGL, to ensure crisp text and accessibility.



Phase 0: Research & Architecture (CURRENT PHASE)
Phase 1: App Foundation (Next.js, Zustand, TypeScript Models, Spring Boot backend schema design)
Phase 2: 3D Foundation (R3F Canvas, Camera, Lighting, Primitive placeholders)
Phase 3: Steps 1 & 2 (Airport Overview & Employee Check-in instancing)
Phase 4: Steps 3 & 4 (Flight tracking, camera locking, and project data injection)
Phase 5: Step 5 (Signature interaction: Exploded aircraft view and tech node mapping)
Phase 6: Steps 6 & 7 (Departure Board sync & Control Tower Dashboard routing)
Phase 7: Steps 8 & 9 (Refuel logic, Takeoff animation sequences based on data velocity)
Phase 8: Backend & DB Integration (Spring Boot & PostgreSQL connection)
Phase 9: AI Integration (Python logic for upgrades and flight speed predictions)
Phase 10: Visual Polish (Swap primitives for final assets, add lighting/particles)
Phase 11: Performance Profiling & Optimization



Step 1: Inspect the current repository (configs, existing code).
Step 2: Identify technical risks in implementing the 9-step seamless camera transitions.
Step 3: Generate the comprehensive Master Architecture Plan based strictly on the <output_requirements>.
Step 4: Stop and wait for human approval.



Generate a Master Product & Engineering Plan formatted in Markdown. Include the following sections exactly:
A. Executive Summary
B. Proposed Architecture (React DOM vs R3F Roster vs nestJs Backend)
C. Folder Structure (Frontend & Backend separation)
D. Data Model (TypeScript/interfaces for Employee, Project, Technology)
E. State Machine (Explicit mappings for the 9 visual storyboard steps)
F. 3D Architecture (Camera transitions, Exploded view mechanics, Instancing for employees)
G. Backend & AI Architecture (nestJs API boundaries, Python AI integration)
H. Roadmap (Phases 1-11 detailed)
I. Risk Mitigation (Performance, state sync, camera pathing)
J. Definition of Done (Criteria for completing the next immediate implementation phase)

