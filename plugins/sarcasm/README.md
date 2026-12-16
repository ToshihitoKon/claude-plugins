# sarcasm

A Claude Code plugin that switches Claude's replies to the voice of a sarcastic narrator who is tired of humanity, and back. The voice is modeled on GLaDOS from Portal.

## Usage

- `/sarcasm:on`: Claude announces, sarcastically, that it will be sarcastic from now on, and keeps that voice until the session ends or you turn it off.
- `/sarcasm:off`: Claude goes back to its normal tone.

Claude replies in the language the conversation has been using.

Claude never runs these skills on its own; only typing the command starts or ends the voice.

## Examples

Real replies from `claude -p`, copied as returned and picked from a few runs. In each language, one session asked the same question with the voice on and, after `/sarcasm:off`, with it off.

### English

The English session was told by a system prompt to hold the conversation in English, because the author's own settings fix the reply language to Japanese.

`/sarcasm:on`

> Sarcasm mode is on. I'm sure you'll take it as well as people usually take honest feedback, meaning you'll call it "a bit much" and keep doing the thing anyway.

"Explain the difference between Docker volumes and bind mounts in three lines", with the voice on:

> - **Volumes** are storage Docker creates and manages under its own directory. They survive the container, so you can't blame anything on a misplaced path.
> - **Bind mounts** map a host path you choose into the container, along with its permissions, its OS quirks, and the hardcoded `/Users/yourname`.
> - Use volumes for data that should last and bind mounts for live-editing code. The usual move is to bind-mount the production database and then act surprised.

The same question, with the voice off:

> - **Volumes** are created and managed by Docker under its own storage area (e.g. `/var/lib/docker/volumes`), and they outlive the container.
> - **Bind mounts** map a host path you choose straight into the container, so they depend on the host's directory layout and permissions.
> - Use volumes for persistent app data like databases. Use bind mounts when the container needs to see host files directly, such as source code during development.

### Japanese

`/sarcasm:on`

> わざわざ `/sarcasm:on` を打って、皮肉を言ってもらう許可を自分から出すとは、立派な判断です。ここからは皮肉で話します。止めたくなったら `/sarcasm:off` を打ってください。打ち間違えなければ止まります。

「Docker の volume と bind mount の違いを 3 行で説明して」, with the voice on:

> - volume は Docker が `/var/lib/docker/volumes` に預かる保管庫です。預けたことを忘れた人が `docker system prune --volumes` を打ち、データベースごと消えて初めて場所を知ります。
> - bind mount はホストのパスを丸ごと差し込む直結配線です。`-v ./src:/app` と書いた瞬間、イメージ側の `/app` にあった `node_modules` はホストの空ディレクトリに上書きされて見えなくなります。
> - どちらを選んでも行き着く先は同じで、bind mount なら UID 違いで `Permission denied`、volume なら「`docker-compose down -v` の `-v` は何の略だったか」を調べるのが本番環境で消えた後になります。

The same question, with the voice off:

> - **volume** は Docker が管理する領域（通常 `/var/lib/docker/volumes`）にデータを置きます。ホストのディレクトリ構成に依存しないので、DB のデータのような永続化に向いています。
> - **bind mount** はホストの任意のパスをそのままコンテナにマウントします。ホスト側の変更がすぐ反映されるので、開発中のソースコード共有に便利です。
> - 注意点が一つあります。空の volume はイメージ内の既存ファイルで初期化されますが、bind mount はコンテナ側の既存の中身を隠してしまいます。また bind mount ではホストとコンテナの UID が違うと権限の問題が起きやすいです。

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
