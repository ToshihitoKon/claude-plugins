# claude-plugins

ToshihitoKon's Claude Code plugin marketplace.

## Plugins

- [rainbow-working](plugins/rainbow-working/): shows a flowing rainbow band above the prompt and a rainbow spinner word while Claude is working, so you can tell from a distance that a turn is running.

  ![rainbow-working while Claude is working](plugins/rainbow-working/screenshot.webp)

- [clawd-reply-color](plugins/clawd-reply-color/): draws the prose of Claude's replies in the terminal in an orange close to Clawd, with the shade picked in `/config`.

  ![A reply drawn by clawd-reply-color](plugins/clawd-reply-color/screenshot.webp)

- [sarcasm](plugins/sarcasm/): switches Claude's replies to a sarcastic voice modeled on GLaDOS from Portal with `/sarcasm:on`, and back with `/sarcasm:off`.

## Install

At the prompt of a terminal session:

```
/plugin marketplace add ToshihitoKon/claude-plugins
/plugin install rainbow-working@toshihitokon
```

Or in one line (answer `y` to add the marketplace, then choose a scope):

```
/plugin install rainbow-working --marketplace ToshihitoKon/claude-plugins
```

From a shell:

```
claude plugin install rainbow-working --marketplace ToshihitoKon/claude-plugins
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `ToshihitoKon/claude-plugins`, then Add plugin.

## License

MIT
