# Graph Report - -  (2026-12-29)

## Corpus Check
- Corpus is ~360 words - fits in a single context window. You may not need a graph.

## Summary
- 10 nodes · 12 edges · 4 communities (1 shown, 3 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.8)
- Token cost: 107,561 input · 0 output

## Community Hubs (Navigation)
- KHTTAF Video Production
- Model Routing
- Direct Replies
- Accessory Sales README

## God Nodes (most connected - your core abstractions)
1. `Automatic Model Routing (توزيع الشغل على الموديلات)` - 4 edges
2. `KHTTAF Videos` - 3 edges
3. `Main Session (direct answers)` - 2 edges
4. `Libyan Arabic, Brief Replies` - 2 edges
5. `anas Skill` - 2 edges
6. `makki Skill` - 2 edges
7. `Delegation Rules` - 1 edges
8. `Accessory Sales (بيع اكسسوارات)` - 0 edges

## Surprising Connections (you probably didn't know these)
- `Libyan Arabic, Brief Replies` --conceptually_related_to--> `video-maker Agent (Sonnet)`  [INFERRED]
  CLAUDE.md → .claude/agents/video-maker.md
- `Automatic Model Routing (توزيع الشغل على الموديلات)` --references--> `video-maker Agent (Sonnet)`  [EXTRACTED]
  CLAUDE.md → .claude/agents/video-maker.md
- `Automatic Model Routing (توزيع الشغل على الموديلات)` --references--> `hard-tasks Agent (Opus)`  [EXTRACTED]
  CLAUDE.md → .claude/agents/hard-tasks.md
- `hard-tasks Agent (Opus)` --references--> `video-maker Agent (Sonnet)`  [EXTRACTED]
  .claude/agents/hard-tasks.md → .claude/agents/video-maker.md

## Hyperedges (group relationships)
- **Credit-Saving Model Routing** — claude_main_session, _claude_agents_video_maker_video_maker, _claude_agents_hard_tasks_hard_tasks [EXTRACTED 1.00]

## Communities (4 total, 3 thin omitted)

### Community 0 - "KHTTAF Video Production"
Cohesion: 0.83
Nodes (4): anas Skill, KHTTAF Videos, makki Skill, video-maker Agent (Sonnet)

## Knowledge Gaps
- **1 isolated node(s):** `Accessory Sales (بيع اكسسوارات)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `video-maker Agent (Sonnet)` connect `KHTTAF Video Production` to `Model Routing`, `Direct Replies`?**
  _High betweenness centrality (0.486) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Libyan Arabic, Brief Replies` (e.g. with `video-maker Agent (Sonnet)` and `Main Session (direct answers)`) actually correct?**
  _`Libyan Arabic, Brief Replies` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Accessory Sales (بيع اكسسوارات)` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `Automatic Model Routing (توزيع الشغل على الموديلات)` connect `Model Routing` to `KHTTAF Video Production`, `Direct Replies`?**
  _High betweenness centrality (0.278) - this node is a cross-community bridge._
- **Why does `Libyan Arabic, Brief Replies` connect `Direct Replies` to `KHTTAF Video Production`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._