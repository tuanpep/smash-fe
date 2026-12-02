# Proposed protected-file installs

The repo hook blocks agent edits to these paths. Factory Lead copies each file to its real location after review.

| Proposed path                       | Install as                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `AGENTS__md`                        | `AGENTS.md` (named `__md` so agents can write the proposal without tripping the `AGENTS.md` protect pattern) |
| `.github__pull_request_template.md` | `.github/pull_request_template.md`                                                                           |
| `.github__workflows__ci.yml`        | `.github/workflows/ci.yml`                                                                                   |
| `.cursor__hooks.json`               | `.cursor/hooks.json`                                                                                         |
| `.cursor__hooks__check-on-stop.sh`  | `.cursor/hooks/check-on-stop.sh` (chmod +x)                                                                  |

After installing `.cursor/hooks/check-on-stop.sh`, extend `.cursor/hooks/test-hooks.sh` if needed so CI still covers stop-hook behavior.
