# Repository skills

Agent skills owned by the `sdkwork-birdcoder2-portal` repository module.

Authority: `../sdkwork-specs/AGENT_SKILLS_SPEC.md`, `../sdkwork-specs/SDKWORK_WORKSPACE_SPEC.md`
section 3, and `../sdkwork-specs/NAMING_SPEC.md` section 5.1.

## Rules

- One directory per skill: `skills/<skill-name>/SKILL.md`, with flat `name` and `description`
  frontmatter.
- The `name` equals the directory name.
- A skill states what it does and when to use it; it never restates a global `*_SPEC.md` body.
- `.sdkwork/skills/` is retired; host discovery paths such as `.agents/skills/` are pointers only.

## Verification

```bash
node ../sdkwork-specs/tools/check-agent-skills.mjs --root .
```

There are no skills yet.
