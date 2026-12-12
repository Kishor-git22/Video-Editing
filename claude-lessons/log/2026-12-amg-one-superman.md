# Kick Store "AMG One Superman": corrections

Drop `videos/kickstore/2026-12-08-amg-one-superman/`. Mistake ids: [MISTAKES.md](../MISTAKES.md).

| Round | The user said | What was wrong | Root cause | Id | Fixed by |
| --- | --- | --- | --- | --- | --- |
| Thumbnail | "I need to research the thing I have asked you and not to create anything" | After the research page, Claude proposed thumbnail concepts, then built three style frames and a private preview page | Claude turned a research request into a build plan and took "continue" and "yes" to its own proposal as the task | (new) | Rule 0 in `/thumbnail-image-edit`: research means research; build only when asked in so many words |
