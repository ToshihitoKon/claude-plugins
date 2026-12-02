# clawd-reply-color

A Claude Code mod that draws the prose of Claude's replies in the terminal in an orange close to Clawd, the mascot on the Claude Code startup screen, so replies stand apart from your prompts and tool output.

![A reply drawn by clawd-reply-color with the bright color](screenshot.webp)

In each reply:

- paragraphs and headings are drawn in the orange; headings keep their bold (and h1 its underline)
- `**bold**`, `*italic*` and links keep their styling, and inline code keeps the code color
- list items stay in the default text color, so a long list does not turn into a wall of orange
- code blocks, tables, block quotes and horizontal rules are handed to Claude Code's own Markdown renderer and keep its colors

Only the terminal is affected. The desktop app, IDE extensions and mobile keep their own look.

## Color setting

Open `/config` and pick **Reply text color**:

- `auto` (default): `bright` on a dark theme, `clawd` on a light theme. When the theme name does not say dark or light, `clawd` is used, since the theme already adjusts it.
- `clawd`: the theme's own Clawd orange (theme key `claude`). It is easy to read on light backgrounds but dim on black.
- `bright`: `#F9B694`, a lighter orange that reads well on dark backgrounds.

A change redraws replies already on screen. When you switch the theme in `/config`, `auto` follows it right away.

## Limits

- The mod parses Markdown itself, line by line. `_underscore_` emphasis, reference-style links and HTML are drawn as plain text.
- Because the mod draws the reply row itself, it also draws the `⏺` that opens a reply.

## Install

```
/plugin install clawd-reply-color --marketplace ToshihitoKon/claude-plugins
```

Answer `y` to add the marketplace, then choose a scope (user scope loads it in every session).
