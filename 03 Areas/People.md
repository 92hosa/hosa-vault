---
type: area
updated: 2026-12-10
---
# People

## Close
- **Tristan**: my brother
- **Someya**: ex-girlfriend (just broke up, Dec 2026; not sure if it's final)
- **Friends:** Chiddy, Bryan, Jeannie, Gavino, Djamel

## Linked projects
```base
filters:
  and:
    - file.inFolder("02 Projects")
    - 'area == "People"'
views:
  - type: table
    name: Projects
    order:
      - file.name
      - status
      - due
```
