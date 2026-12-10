---
type: area
updated: 2026-12-10
---
# Money

## Income (new job from Dec 2026)
- 45 hrs × €15.30 = **€688.50 a week gross** (about €35,800 a year).
- Estimated take-home using 2027 tax rates: **~€591 a week / ~€2,560 a month**.
- With the **Rent Tax Credit** claimed on Revenue's myAccount (worth €1,000 a year): **~€610 a week / ~€2,645 a month**.
- Check against the first payslips and update this.

## Monthly spending (my estimate)
| Item | € / month |
|---|---|
| Rent | 300 |
| Weed | 200–400 |
| Phone (contract, ~20 months left) | 85 |
| Transport | 50 |
| Claude Pro + other subscriptions | ~50 |
| Food, nights out, clothes, toiletries etc. | ~200–300 |
| **Total** | **~885–1,185** |

**Left over: roughly €1,400–1,700 a month.**

## Plan for the leftover (draft, to agree with Claude)
- Emergency fund first
- Driving fund (lessons from ~March–April 2027; get insurance quotes before choosing a car)
- Project fund (sewing machine, first clothing drop, side projects)
- Free money

## Ongoing
- Track first payslips
- Claim Rent Tax Credit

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
