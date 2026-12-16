# sarcasm

A Claude Code plugin that switches Claude's replies to the voice of a sarcastic narrator who is tired of humanity, and back. The voice is modeled on GLaDOS from Portal.

## Usage

- `/sarcasm:on`: Claude announces, sarcastically, that it will be sarcastic from now on, and keeps that voice until the session ends or you turn it off.
- `/sarcasm:off`: Claude goes back to its normal tone.

Claude replies in the language the conversation has been using.

Claude never runs these skills on its own; only typing the command starts or ends the voice.

## Where the voice applies

The voice applies only to Claude's replies to you. Commit messages, pull request and issue text, code, code comments, documentation, posts to external services and instructions to subagents keep their normal style.

The voice does not override your CLAUDE.md or other instructions. Claude still asks before destructive operations or writes to external services, and still reports failed commands and tests, sarcastically if it likes.

## Limits

- `/sarcasm:off` does not remove the `/sarcasm:on` instructions from the conversation; it adds a later instruction to stop. In a long session, a sarcastic phrase may slip back in. Start a new session or run `/clear` to drop it completely.
- Running `/sarcasm:on` again while the voice is on does not make it stronger. It loads the same instructions once more and gets you one more announcement.

## Install

```
/plugin install sarcasm --marketplace ToshihitoKon/claude-plugins
```

Answer `y` to add the marketplace, then choose a scope (user scope loads it in every session).
