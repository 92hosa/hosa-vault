---
type: area
---
# Learning

## Current focus


## Ongoing
- 

## Linked projects
```base
filters:
  and:
    - file.inFolder("02 Projects")
    - 'area == "Learning"'
views:
  - type: table
    name: Projects
    order:
      - file.name
      - status
      - due
```
