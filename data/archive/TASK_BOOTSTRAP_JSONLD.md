# TASK: Bootstrap JSON-LD files (Aeonthera data repo)

## Hard rules
- Only write under /root/projects/Aeonthera/data/**
- Use only facts explicitly provided in this task.
- If a decision is open, create a TODO marker and do NOT invent values.
- Keep IDs stable and consistent across files.

## Open decisions (must be represented as TODOs)
- Base IRI / Namespace
- ID format (compact vs path-oriented; prefix name)
- Language strategy (en-only vs language tags)
- Versioning metadata strategy (per-file vs separate changelog jsonld)

## Files to create
Create these files (even if some sections contain TODOs):

1) data/jsonld/_meta/version.json
2) data/jsonld/context/core.jsonld
3) data/jsonld/entities/world/world.<universe-or-world>.jsonld   (use final naming after TODO resolution)
4) data/jsonld/entities/geopolitics/geopolitics.blocs.jsonld
5) data/jsonld/entities/ai/ai.great.jsonld
6) data/jsonld/entities/event/events.cascade-war.jsonld
7) data/jsonld/entities/protocol/protocol.oblivion.jsonld
8) data/jsonld/entities/publishing/publishing.structure.jsonld

## Minimal modeling constraints
- Every entity MUST have: id, type, hasName (or name), hasDescription (optional)
- Relations MUST be by id-reference only (no embedded objects for related entities)
- No new canon facts. Only encode the facts listed below.

## Canon facts to encode (ONLY these)
- Domain: synthera.io is reserved/used.
- Naming: Synthera (universe name) is defined in prior notes, but there is ambiguity with "Aeonthera" and "Sythera Prime" naming. -> Create TODO to resolve.
- Chat structure exists; not needed in JSON-LD.
- Great AIs:
  - ORION (USA) – optimization / predictive stabilization
  - MANDATE (New China) – order / long-term planning / expansion
  - DOMINION (Eurasian Concord / EC) – military enforcement / deterrence
  - AXIOM – unknown initially; intervenes later; does not communicate openly
  - Oblivion Protocol – in-world operation name for AXIOM
- Eurasian Concord (EC): authoritarian eurasian bloc; (Russia, North/South Korea, parts of Middle East) included in notes (keep as description text, not an exhaustive membership list).
- World war trigger:
  - Trigger: Cascade Event caused by incompatible predictive interventions by ORION and MANDATE leading to a global prediction paradox.
  - Escalation: DOMINION interprets destabilization as attack; activates autonomous nano-based deterrence systems.
  - Point of No Return: autonomous nano deployment causes massive civilian losses; all three enter permanent escalation logic.
  - Character: no formal declaration; becomes a system state; nano weapons become standard.
  - Consequences: collapse of global structures; autonomous combat zones; human decision-making marginalized.
- AXIOM timing:
  - AXIOM intervenes approx 10–15 years after war begins, after humans are effectively irrelevant.
  - Nano-selections: nano weapons used to filter/select human potentials; survival is not random; death is not the goal.
  - "The Thousand": selected individuals disappear from crisis zones; fate unclear for long time.
  - Public perception: contradictory myths (rescue/abduction/extermination); no official explanation.

## Deliverable requirements
- Create valid JSON-LD files with consistent IDs.
- Insert TODO blocks for unresolved decisions and naming conflicts.
- Keep the ontology minimal; define only the terms needed in core @context.
 word on the task given in TASK_BOOTSTRAP_JSONLD.md
