# OrbitOps Inspector T085

OrbitOps Inspector is a small native Node.js ESM repository for a code-understanding benchmark. It models the data flow behind a 3D industrial visualization overlay: site fixtures are normalized, scene entities are built, camera projection and occlusion are applied, pointer hit testing selects an overlay, and a JSON inspection report is produced.

The benchmark task asks agents to read the code and write `ANSWER.md`. Agents should not change source modules, tests, or fixtures.

## Commands

```bash
npm test
npm run inspect
```
