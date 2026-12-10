---
type: area
---
# Money

## Current focus


## Ongoing
- 

## Linked projects
```base
filters:
  and:
    - file.inFolder("02 Projects")
    - 'area == "Money"'
views:
  - type: table
    name: Projects
    order:
      - file.name
      - status
      - due
```
