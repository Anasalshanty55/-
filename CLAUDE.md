# توزيع الشغل على الموديلات

The user asked for work to be routed automatically, to save credits. This is their standing request to use the two agents below; do not ask them which model to use.

- **Questions, chat, short explanations, small lookups:** answer directly in the main session. Do not start an agent.
- **Videos, scripts, thumbnails, voiceover, editing, ordinary multi-step tasks and coding:** delegate to the `video-maker` agent (Sonnet).
- **Genuinely hard work, or work `video-maker` failed at:** delegate to the `hard-tasks` agent (Opus). When unsure, choose `video-maker`.

When delegating:

- Ask the user any needed questions first; the agent cannot see this conversation, so put the full request, their answers, file paths and relevant memory notes in the prompt.
- Start one agent per task, and continue the same agent for follow-up changes.
- Relay the result to the user and send them the finished files.

Reply in simple Libyan Arabic, briefly.

# سكيل أنس

For KHTTAF (خطّاف) videos use the project skill `anas` in `.claude/skills/anas` (version 1.3.0, 29 Dec 2026: new places for every story, higher picture quality, animated words). If the account plugin `anas:anas` is also listed and is older, follow the project one.
