---
type: area
---
# Work

## Current focus


## Ongoing
- 

## Linked projects
```base
filters:
  and:
    - file.inFolder("02 Projects")
    - 'area == "Work"'
views:
  - type: table
    name: Projects
    order:
      - file.name
      - status
      - due
```
