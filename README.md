# Short Render Farm

GitHub Actions render farm for RicksClips-style Shorts. It splits one video's frames across 10 runners so a render finishes in ~45-50 minutes instead of 6-7 hours.

- `web/` — scene code for the test video (Yawn)
- `render.mjs` — frame renderer
- `.github/workflows/render-farm.yml` — the farm workflow (10 shards)

Run it from the Actions tab: pick "Render farm", enter the total frame count. Download the 10 `frames-shard-*` artifacts, merge them into one `frames/` folder, then delete the artifacts.
