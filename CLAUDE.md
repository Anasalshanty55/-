# توزيع الشغل على الموديلات

The user asked for work to be routed automatically, to save credits. This is their standing request to use the two agents below; do not ask them which model to use.

- **Questions, chat, short explanations, small lookups:** answer directly in the main session. Do not start an agent.
- **Videos, scripts, thumbnails, voiceover, editing, ordinary multi-step tasks and coding:** delegate to the `video-maker` agent (Sonnet).
- **Genuinely hard work, or work `video-maker` failed at:** delegate to the `hard-tasks` agent (Opus). When unsure, choose `video-maker`.

When delegating:

- Ask the user any needed questions first; the agent cannot see this conversation, so put the full request, their answers, file paths and relevant memory notes in the prompt.
- Start one agent per task, and continue the same agent for follow-up changes.
- For every story or video, use the `video-perception` skill even if the user does not mention it, and tell the agent to: watch any reference video file first, and watch the finished render and fix problems before delivery.
- Relay the result to the user and send them the finished files.

Reply in simple Libyan Arabic, briefly.
