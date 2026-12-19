# Account Store data file (GitHub sync)

The app (v1.7.0+) keeps a copy of its data as `store.json` in a **private** GitHub repo
(Settings → Advanced → GitHub sync). The phone and anyone editing the file (for example Claude,
from chat) change it record by record; the app mixes both sides by record `id` against the last
synced copy, so changes on both sides are kept.

## Rules for editing `store.json` by hand or from a script

1. Always read the file first and write it back with the **same `sha`** (GitHub contents API
   `PUT` with `sha`). If GitHub answers 409, read again and redo the change.
2. Change only the records you mean to change. Give every **new** record a unique `id`
   (any short string, e.g. `c` + timestamp) and `createdAt` (ISO time).
3. On every record you **change**, set `updatedAt` to the current ISO time
   (when the phone changed the same record too, the newer `updatedAt` wins).
4. Never change a value that is `"@phone"`. It stands for photos, payment screenshots or an
   account password that live only on the phone; the app puts the real value back.
5. Keys that start with `_` (`_format`, `_app`, `_by`, `_savedAt`) are written by the app; leave them.
6. To delete a record, remove it from its list. (Accounts are normally moved to the bin instead:
   `"deleted": true, "deletedAt": "<ISO time>"`.)
7. Money is in dollars, numbers with at most 2 decimals. Dates are `YYYY-MM-DD`.

## Top level

| key | what |
|---|---|
| `version` | data version of the app (7) |
| `accounts` | game accounts (stock and sold) |
| `customers` | customers |
| `orders` | one order = one sale event, holds the payments |
| `sales` | lines of orders (an account or an item) |
| `log` | history lines `{ id, t, k, txt, v, rid }` (optional to add) |
| `settings` | store settings (item types, prices, theme...) |

## customers

`{ id, name, platform, username, note, photo, createdAt }`

`platform` is one of `snapchat`, `instagram`, `discord`, `telegram`, `other`.
A customer is matched by name (any case) + platform. Reuse an existing customer when one matches.

## orders

```json
{ "id": "o1", "customerId": "c1", "customerName": "Kasun", "platform": "snapchat",
  "date": "2026-12-19", "method": "paypal",
  "payments": [ { "id": "p1", "amt": 50, "date": "2026-12-19", "method": "paypal" } ],
  "dueDate": "2026-12-25", "reward": 0, "proofs": [], "note": "", "createdAt": "..." }
```

- **Total** = sum of `price` of the order's sales (`sales[].orderId === order.id`).
- **Paid** = sum of `payments[].amt`.
- **Due** = Total − Paid − `reward` (never below 0).
- **Unpaid / To collect** = orders with Due > 0. `dueDate` is the day the customer said they will pay.
- `method` / payment `method`: `paypal`, `cashapp`, `wu` (Western Union), `other` or `""`.
- An order with no sales lines is ignored by the app.

**Mark paid:** append a payment `{ id, amt: <Due>, date: <today>, method }`, set `dueDate: ""`,
set `updatedAt`. A part payment is the same with a smaller `amt` (keep `dueDate`).

## sales (order lines)

Account line:
`{ id, type: "account", accountId, email, orderId, customerId, customerName, platform, price, date, qty: 1, warranty, createdAt }`
— and set the account's `status` to `"sold"` (and its `updatedAt`).

Item line:
`{ id, type: "item", itemType, item, qty, orderId, customerId, customerName, platform, price, date, createdAt }`
— `itemType` is a `k` from `settings.itemTypes` (e.g. `coins`, `moons`, `gems`, `armors`, `sunstone`,
`skin`, `unban`, `cpfix`, rank types `rk_...`), or `other` with the name in `item`.
`price` is the price of the whole line (not per unit).

`type: "replace"` lines are free replacements of a banned account (`fromEmail`); leave them alone.

**New sale from chat:** find or add the customer, add one order (payments as paid so far,
`dueDate` if not fully paid), add one sales line per account/item with `orderId` = the order id.

## accounts

`{ id, email, password, lvl, hp, attack, skin, price, status, note, photos, createdAt, updatedAt }`

`status`: `available` (In stock), `sold`, `replaced`. `skin`: true/false.
`password` and `photos` are `"@phone"` in the file when the phone has them.
