# Print-on-Demand Automation Schema: Shopify + Printful

A data model and pipeline spec for running a print-on-demand (POD) store on
**Shopify** with **Printful** as the print provider, with as little manual work
as possible. An idea becomes a design, the design becomes Shopify products
linked to Printful, and orders flow to Printful and back to the customer with no
hand-offs.

> **Checked against the docs on 2026-11-29:** Printful API v1 and v2 (beta)
> at developers.printful.com, and the Shopify GraphQL Admin API version
> `2026-10` at shopify.dev. Both APIs change, so re-check limits and endpoint
> details before building. Fees, shipping rates, tax terms and Printful's
> return policy were checked the same day against shopify.com/pricing,
> printful.com/shipping, Printful's Terms of Service and Return Policy, and
> the public catalog API. Prices and policies are US figures unless noted.

---

## 0. The key decision: who moves orders?

There are two ways to connect Printful to Shopify. Pick one first, because it
decides how much of this system you build yourself.

| | **A. Native integration** (recommended) | **B. API-only store** |
|---|---|---|
| Setup | Install the Printful app in Shopify | Printful "Manual order / API" store, plus your own Shopify custom app |
| Order import | Printful pulls Shopify orders automatically | You listen to `orders/paid` and call Printful `POST /orders` |
| Tracking back to Shopify | Printful creates the Shopify fulfillment | You call Shopify `fulfillmentCreate` on `shipment_sent` |
| Linking products | Create the product in Shopify, then link each variant to a Printful variant and print file (sync variant). Printful's Products API (`POST /store/products`) only works for Manual/API stores, so products have to start in Shopify. | You keep the variant → Printful mapping in your own DB |
| What you build | Product pipeline, pricing, QA, monitoring | All of A **plus** order routing, holds, cost checks, tracking sync |
| Best when | Printful is your only provider | You need custom routing, approvals, multiple providers, or bundles |

**This spec assumes A.** Sections and rules that only apply to B are marked
**[B only]**. In A, the order and fulfillment entities are still kept, but as a
**mirror** of what Shopify and Printful report, used for metrics and alerts,
not as the thing that drives fulfillment.

---

## 1. Pipeline overview

```
 Idea ─► Design ─► Printful mockups ─► Shopify product ─► Printful sync link ─► Live
                                                                                  │
 Customer pays on Shopify ─► Printful imports order ─► prints ─► ships ─► Shopify fulfillment + tracking email
         (orders/paid)          (order_created)        (inprocess) (shipment_sent)  
```

Every arrow is an **event** (section 4), coming from a Shopify webhook, a
Printful webhook, or this system's own jobs. Automation rules (section 6) move
entities forward. A human steps in only when a rule sends work to
`needs_review`.

---

## 2. Entities

All entities share these base fields:

| Field        | Type              | Notes                                   |
|--------------|-------------------|-----------------------------------------|
| `id`         | string (ULID)     | Internal ID, sortable                   |
| `created_at` | ISO-8601 datetime |                                         |
| `updated_at` | ISO-8601 datetime |                                         |
| `status`     | enum              | Per-entity state machine (section 3)    |
| `tags`       | string[]          | Niche, season, campaign                 |

External IDs are stored as strings. Shopify IDs are kept as full GIDs
(`gid://shopify/Product/123`), and Printful IDs as numbers-as-strings.

### 2.1 `Niche`
| Field            | Type     | Notes                                              |
|------------------|----------|----------------------------------------------------|
| `name`           | string   | e.g. "Nurses humor", "Minimalist hiking"           |
| `keywords`       | string[] | Seed keywords for SEO and Shopify tags             |
| `shopify_collection_id` | string? | Collection GID products in this niche join |
| `score`          | number   | 0–100, from demand/competition research            |
| `blocked_terms`  | string[] | Trademarked or banned words for this niche         |

### 2.2 `Idea`
| Field            | Type      | Notes                                             |
|------------------|-----------|---------------------------------------------------|
| `niche_id`       | ref Niche |                                                   |
| `title`          | string    | Working title / slogan                            |
| `concept`        | string    | Brief for the designer or image generator         |
| `source`         | enum      | `manual` \| `trend_feed` \| `ai_generated` \| `customer_request` |
| `demand_score`   | number    | 0–100                                             |
| `competition`    | number    | 0–100 (higher = more crowded)                     |
| `priority`       | number    | Computed: `demand_score * (1 - competition/100)`  |

### 2.3 `Design`
| Field            | Type         | Notes                                          |
|------------------|--------------|------------------------------------------------|
| `idea_id`        | ref Idea     |                                                |
| `version`        | integer      | Bumped on every revision                       |
| `files`          | DesignFile[] | One per Printful placement                     |
| `light_bg_ok`    | boolean      | Readable on light garment colors               |
| `dark_bg_ok`     | boolean      | Readable on dark garment colors                |
| `qa`             | QAResult     | See below                                      |
| `license`        | enum         | `original` \| `licensed` \| `public_domain`    |

`DesignFile`: one per Printful **placement** (Printful's name for a print area).
```json
{
  "placement": "front",            // Printful placement, sent as `type` in files arrays: default | front | back | sleeve_left | embroidery_chest_left ...
  "source_url": "https://cdn.example.com/designs/01J.../front.png",
  "printful_file_id": 123456789,   // from Printful POST /files, set after upload
  "width_px": 4500,
  "height_px": 5400,
  "dpi": 300,
  "format": "png",
  "transparent": true,
  "checksum_sha256": "..."
}
```

`QAResult`: checks run before any Printful or Shopify call.
```json
{
  "passed": false,
  "checks": [
    { "name": "printfile_size",   "passed": true,  "required": "4500x5400 @150dpi min" },
    { "name": "transparent_bg",   "passed": true  },
    { "name": "trademark_scan",   "passed": false, "hits": ["<term>"] },
    { "name": "text_spellcheck",  "passed": true  },
    { "name": "embroidery_colors","passed": true,  "note": "only for embroidery placements" }
  ],
  "reviewed_by": null
}
```
Required print file sizes come from Printful
`GET /mockup-generator/printfiles/{catalog_product_id}` per product and
placement. Don't hardcode them.

### 2.4 `Blank` (Printful catalog product)
Synced from the Printful catalog (`GET /products`, `GET /products/{id}`; v2:
`/v2/catalog-products`).

| Field                  | Type          | Notes                                       |
|------------------------|---------------|---------------------------------------------|
| `printful_product_id`  | integer       | Catalog product, e.g. 71 = "Unisex Staple T-Shirt \| Bella + Canvas 3001" |
| `name`                 | string        |                                             |
| `category`             | enum          | `tshirt` \| `hoodie` \| `mug` \| `poster` \| `tote` \| `sticker` \| `phone_case` \| ... |
| `placements`           | Placement[]   | name, print file px size, DPI (from printfiles endpoint) |
| `variants`             | BlankVariant[]| See below                                   |
| `avg_fulfillment_days` | number        | From Printful's published averages          |

`BlankVariant`:
```json
{
  "printful_variant_id": 4017,     // Catalog variant ID: needed for sync variants and orders
  "color": "Black",
  "color_hex": "#0b0b0b",
  "size": "M",
  "cost": { "amount": "11.92", "currency": "USD" },  // 3001 Black M. XS–XL $11.92; 2XL $13.92, then +$2 per size up to 5XL $19.92
  "in_stock": true                 // kept fresh by the catalog_stock_updated webhook
}
```

### 2.5 `Product`
One design on one blank, published as one Shopify product.

| Field                   | Type            | Notes                                     |
|-------------------------|-----------------|-------------------------------------------|
| `design_id`             | ref Design      |                                           |
| `blank_id`              | ref Blank       |                                           |
| `shopify_product_id`    | string          | `gid://shopify/Product/...`               |
| `shopify_handle`        | string          | URL slug                                  |
| `printful_sync_product_id` | string?      | Appears once Printful imports the Shopify product |
| `variants`              | Variant[]       | color × size actually offered. Max 100: Printful's limit per sync product (Shopify allows 2,048) |
| `mockups`               | Mockup[]        | From the Printful mockup generator        |
| `seo`                   | object          | `title` (≤ 70 chars), `description` (≤ 320 chars) |
| `body_html`             | string          | Product description                       |
| `pricing_rule`          | ref PricingRule |                                           |

`Variant`: the join between Shopify and Printful.
```json
{
  "sku": "NRS-COFFEE-TEE-BLK-M",
  "option_values": { "Color": "Black", "Size": "M" },   // Shopify allows at most 3 options per product
  "shopify_variant_id": "gid://shopify/ProductVariant/4455...",
  "printful_variant_id": 4017,                         // catalog variant
  "printful_sync_variant_id": "3998...",               // set when the link is made (A)
  "sync_status": "synced",                             // unsynced | synced | ignored
  "cost": { "amount": "11.92", "currency": "USD" },
  "price": { "amount": "21.99", "currency": "USD" },   // default rule below, Basic plan, shipping charged separately
  "compare_at_price": null,
  "enabled": true
}
```

### 2.6 `Mockup`
```json
{
  "printful_task_key": "gt-123456789",
  "placement": "front",
  "color": "Black",
  "style": "Front, flat",
  "url": "https://printful-upload.s3.amazonaws.com/...",
  "shopify_media_id": "gid://shopify/MediaImage/...",
  "is_primary": true
}
```
Printful mockup URLs are temporary. Upload them to Shopify (or your own
storage) right away and keep the Shopify media ID.

### 2.7 `Order` (mirror in A, driver in B)
| Field               | Type          | Notes                                      |
|---------------------|---------------|--------------------------------------------|
| `shopify_order_id`  | string        | GID. Unique, used as the idempotency key   |
| `shopify_order_name`| string        | e.g. `#1042`                               |
| `printful_order_id` | string?       | Printful's order ID                        |
| `printful_external_id` | string     | What Printful stores as `external_id`: the Shopify order ID |
| `line_items`        | LineItem[]    | `shopify_variant_id`, `sku`, `qty`, `unit_price` |
| `totals`            | object        | subtotal, shipping charged, tax, discounts, total |
| `printful_costs`    | object        | subtotal, shipping, tax, total (from Printful order) |
| `risk_recommendation` | enum        | Shopify `OrderRiskSummary.recommendation`: `ACCEPT` \| `INVESTIGATE` \| `CANCEL` \| `NONE` |
| `printful_status`   | enum          | Printful: `draft` \| `pending` \| `failed` \| `canceled` \| `inprocess` \| `onhold` \| `partial` \| `fulfilled` |

Customer name and address aren't copied into this table in A, since Shopify
and Printful already hold them. In B, keep only what Printful needs and delete
it on the retention schedule (section 9).

### 2.8 `Shipment`
One Printful package. An order can ship in several.

| Field                 | Type     | Notes                                       |
|-----------------------|----------|---------------------------------------------|
| `order_id`            | ref Order|                                             |
| `printful_shipment_id`| string   |                                             |
| `carrier`             | string   |                                             |
| `service`             | string   |                                             |
| `tracking_number`     | string   |                                             |
| `tracking_url`        | string   |                                             |
| `items`               | object[] | Which line items are in this package        |
| `shopify_fulfillment_id` | string?| Set when the Shopify fulfillment exists     |
| `shipped_at`          | datetime |                                             |
| `delivered_at`        | datetime?| From the Printful v2 `shipment_delivered` webhook |

### 2.9 `PricingRule`
```json
{
  "id": "pr_default_apparel",
  "strategy": "target_margin",          // target_margin | fixed_markup | fixed_price
  "target_margin_pct": 40,
  "min_profit": { "amount": "7.00", "currency": "USD" },
  "payment_fee_pct": 2.9,               // Shopify Payments US online standard card rate (see table below)
  "payment_fee_fixed": "0.30",
  "third_party_fee_pct": 0,             // only if NOT using Shopify Payments: 2 / 1 / 0.6 / 0.2 by plan
  "shipping_strategy": "charge_printful_rates",  // charge_printful_rates | free_shipping_baked_in
  "baked_in_shipping": "4.95",          // Printful US shirt rate, first item; each extra item +$2.20
  "round_to": 0.99,
  "size_surcharge_passthrough": true    // Printful charges more from 2XL up: price those sizes higher
}
```

Price formula (`target_margin`):
```
cost  = printful_variant.cost + (baked_in_shipping if free shipping else 0)
raw   = (cost + payment_fee_fixed) / (1 - target_margin - payment_fee_pct - third_party_fee_pct)
price = max(raw, cost + payment_fee_fixed + min_profit) → round up to .round_to
```
Worked example (Basic plan, 3001 tee, shipping charged separately):
`(11.92 + 0.30) / (1 − 0.40 − 0.029) = 21.40 → $21.99`. The same tee in 2XL
gives $24.99. With `free_shipping_baked_in`, cost becomes 11.92 + 4.95 and
the price is $30.99.

**Shopify fees (US, from shopify.com/pricing):**

| Plan | Monthly (billed yearly / monthly) | Online card rate (Shopify Payments) | Premium cards | Third-party payment provider fee |
|------|------|------|------|------|
| Basic | $29 / $39 | 2.9% + 30¢ | 3.5% + 30¢ | 2% |
| Grow | $79 / $105 | 2.7% + 30¢ | 3.3% + 30¢ | 1% |
| Advanced | $299 / $399 | 2.5% + 30¢ | 3.1% + 30¢ | 0.6% |
| Plus | from $2,300 | 2.25% + 30¢ | 2.95% + 30¢ | 0.2% |

International cards add 1% on every plan. The rule uses the standard rate,
so international and premium-card orders earn slightly less margin than
planned. Charging Printful's live shipping rates at checkout uses Shopify's
"live 3rd-party shipping rates", which the pricing page lists from Advanced
up. On Basic or Grow, use flat shipping rates or `free_shipping_baked_in`.

**Tax:** under Printful's Terms of Service (section 10), you're responsible
for charging and paying the sales tax, VAT or GST on what you sell, so turn
on tax collection in Shopify. In some US states and countries Printful also
charges you tax on its own invoice unless you give it a resale certificate
or VAT ID. Record that tax in `printful_costs.tax`, so the margin metric
counts it.

### 2.10 `Issue`
| Field              | Type      | Notes                                          |
|--------------------|-----------|------------------------------------------------|
| `order_id`         | ref Order |                                                |
| `type`             | enum      | `misprint` \| `damaged` \| `lost` \| `wrong_item` \| `size_exchange` \| `returned_to_sender` \| `other` |
| `evidence`         | string[]  | Customer photo URLs, attached to Printful's problem report |
| `claim_deadline`   | date      | 30 days after delivery, or after estimated delivery for `lost` |
| `resolution`       | enum      | `reprint` \| `refund` \| `partial_refund` \| `denied` |
| `printful_report_ref` | string?| Printful's reference for the reported problem  |

What Printful's Return Policy says (last updated June 3, 2022, and still
current on 2026-11-29):

| Situation | Deadline | Who pays |
|-----------|----------|----------|
| Misprinted, damaged or defective item | 30 days after the product is received | Printful, if it decides the error is theirs |
| Package lost in transit | 30 days after the estimated delivery date | Printful, if it decides the error is theirs |
| Wrong or insufficient address: package comes back | n/a | You pay to reship |
| Unclaimed by the customer: package comes back | Printful donates unclaimed returns after 30 days | You pay to reship |
| Buyer's remorse, wrong size, size exchange | n/a | You: place a new order at your own cost |

Keep Printful's facility as the return address (the default). If you change
it, you become liable for returned shipments. Claims are filed as a
"problem report" in the Printful dashboard; the policy doesn't describe an
API for them.

---

## 3. State machines

### Idea
```
new ─► researching ─► approved ─► in_design ─► done
                 └──► rejected
```

### Design
```
draft ─► qa_pending ─► qa_passed ─► files_uploaded (Printful file IDs set) ─► published
              └──► qa_failed ─► needs_review ─► draft (v+1) | archived
```

### Product
```
building ─► mockups_ready ─► priced ─► shopify_draft ─► linking ─► active ─► archived
                                                           │
                                                           └──► link_failed ─► needs_review
```
- `shopify_draft`: created in Shopify with `status: DRAFT`, so customers can't
  buy an item Printful can't print yet.
- `linking`: waiting for Printful to import the product, then for every
  variant to become a synced Printful sync variant. Printful says the import
  can take "from a couple of seconds up to a few hours", and sync variants
  can't be updated before it finishes.
- `active`: Shopify `status: ACTIVE`, published to the Online Store channel.

### Order (mirror, A)
```
paid ─► at_printful (pending) ─► inprocess ─► partially_shipped ─► shipped ─► closed
  │            │
  │            ├──► onhold ─► inprocess | canceled
  │            └──► failed ─► needs_review
  └──► not_imported (no Printful order after 30 min) ─► needs_review
```

### Order (driver, [B only])
```
paid ─► validated ─► submitted (Printful draft) ─► confirmed ─► inprocess ─► shipped ─► closed
  │          └──► on_hold (risk/address/cost) ─► validated | cancelled
  └──► cancelled
```

---

## 4. Events

Each event is written to an append-only log before any rule runs.

```json
{
  "event_id": "evt_01J...",
  "type": "shopify.orders_paid",
  "occurred_at": "2026-11-29T14:03:11Z",
  "source": "shopify_webhook",
  "external_id": "e2c8b0f2-...",   // X-Shopify-Webhook-Id, or Printful order ID + type + created
  "entity": { "kind": "order", "id": "ord_01J..." },
  "payload": { }
}
```

### Shopify webhooks (subscribe with `webhookSubscriptionCreate`)
| Topic                   | Used for                                             |
|-------------------------|------------------------------------------------------|
| `ORDERS_PAID`           | Start the order mirror, or (B) start routing         |
| `ORDERS_CANCELLED`      | (B) cancel the Printful order if not yet in production |
| `FULFILLMENTS_CREATE`   | Confirm Printful's tracking reached Shopify (A)      |
| `PRODUCTS_UPDATE`       | Catch manual edits that break the variant mapping    |
| `REFUNDS_CREATE`        | Margin tracking                                      |
| `APP_UNINSTALLED`       | Stop all jobs for the shop                           |

### Printful webhooks: use v2
Printful has two webhook systems:
- **v1** (`POST /webhooks`) isn't signed. The docs describe no signature or
  secret. A store can have only one v1 webhook URL, and each `POST` replaces
  the whole configuration. Failed deliveries are retried after 1, 4, 16, 64,
  256 and 1024 minutes.
- **v2** (`POST /v2/webhooks/{eventType}`, still beta) signs every event with
  HMAC-SHA256 (see section 9) and adds delivery and catalog price events.

**Use v2 webhooks.** For product linking, poll `GET /sync/products/@{id}`
instead of relying on `product_synced` (see section 5.2).

| v2 event                   | Used for                                          |
|----------------------------|---------------------------------------------------|
| `order_created`            | Mark the mirror `at_printful`                     |
| `order_updated`            | Status changes, costs                             |
| `order_failed`             | Alert: usually a missing file or unsynced variant |
| `order_put_hold` / `shipment_put_hold` | Alert with the hold reason            |
| `order_put_hold_approval` / `shipment_put_hold_approval` | Printful needs you to approve a change |
| `order_remove_hold` / `shipment_remove_hold` | Back to `inprocess`             |
| `order_canceled` / `shipment_canceled` |                                       |
| `order_refunded`           | Margin tracking                                   |
| `shipment_sent`            | Create a Shipment; in B, create the Shopify fulfillment |
| `shipment_delivered`       | Set `delivered_at`; start the review-request timer |
| `shipment_returned`        | Open an Issue (`returned_to_sender`)              |
| `shipment_out_of_stock`    | Alert: an item in a live order can't be produced  |
| `catalog_stock_updated`    | Disable Shopify variants Printful can't print     |
| `catalog_price_changed`    | Reprice affected products                         |
| `mockup_task_finished`     | Continue the product pipeline without polling (v2 mockup tasks) |

The v1 names for the same events are `package_shipped`, `package_returned` and
`stock_updated`. The v1 `stock_updated` event only covers the product IDs you
list in the webhook's `params`.

### Internal events
`idea.created`, `idea.approved`, `design.uploaded`, `design.qa_completed`,
`design.files_uploaded`, `product.mockups_generated`,
`product.shopify_created`, `product.linked`, `product.activated`,
`printful.cost_changed` (from `catalog_price_changed`, with a nightly catalog
diff as a backstop),
`schedule.hourly`, `schedule.daily`.

---

## 5. API reference by step

### 5.1 Auth
| | Shopify | Printful |
|---|---|---|
| Credential | Custom app Admin API access token (or OAuth for a public app) | Private token from the Printful Developer portal, scoped to the store |
| Header | `X-Shopify-Access-Token` | `Authorization: Bearer <token>` (add `X-PF-Store-Id` if the token covers several stores) |
| Scopes | `read_products`, `write_products`, `read_orders` (orders from the last 60 days only; add `read_all_orders` to reconcile older ones). [B only]: `write_merchant_managed_fulfillment_orders`, plus the `fulfill_and_ship_orders` permission for `fulfillmentCreate`. `read_fulfillments` isn't needed: it covers the `FulfillmentService` object, not order fulfillments. | Products, orders, files, webhooks |
| API | GraphQL Admin API, pinned version (e.g. `2026-10`). REST is legacy. | `https://api.printful.com` (v1). v2 at `/v2/...` |

### 5.2 Product pipeline
| Step | Call |
|------|------|
| Print file specs | Printful `GET /mockup-generator/printfiles/{catalog_product_id}` |
| Upload design | Printful `POST /files` with `{ "url": source_url }` → `printful_file_id`. Optional: sync variants and orders also accept a file `url` directly and reuse a file with the same URL. |
| Generate mockups | v1: `POST /mockup-generator/create-task/{catalog_product_id}` → `task_key`, then poll `GET /mockup-generator/task?task_key=...`. v2: `POST /v2/mockup-tasks` and wait for the `mockup_task_finished` webhook. |
| Create product | Shopify `productSet` (title, handle, `descriptionHtml`, options, variants with SKU and price, `status: DRAFT`, tags, SEO, media) |
| Join collection | Shopify `collectionAddProducts` |
| Link to Printful (A) | Poll `GET /sync/products/@{shopify_product_numeric_id}` until Printful has imported the product. Then, for each Shopify variant, call `PUT /sync/variant/@{shopify_variant_numeric_id}` with `variant_id` (catalog variant) and `files: [{ type, id \| url }]`. You can also set `retail_price`, `sku`, `options` and `is_ignored`. **Limit: 10 requests per 60 seconds, with a 60-second lockout if exceeded.** A 20-variant product takes about 2 minutes to link, so run linking from a rate-limited queue. This is v1 only; v2 has no sync-variant endpoints. |
| Go live | Shopify `productUpdate` → `status: ACTIVE`, `publishablePublish` to Online Store |

### 5.3 Orders and fulfillment
**A (native):** Printful imports paid orders and creates Shopify fulfillments
with tracking. This system only reads:
- Printful `GET /orders/@{shopify_order_numeric_id}` to reconcile
- Shopify `order(id:)` for totals, risk and fulfillment status

**[B only]:**
| Step | Call |
|------|------|
| Check cost before submitting | Printful `POST /orders/estimate-costs` |
| Create order | Printful `POST /orders` with `external_id` = Shopify order ID, `recipient`, `items[{ variant_id, quantity, files }]`. Create as a draft; confirm with `POST /orders/{id}/confirm` after checks pass. |
| Cancel | Printful `DELETE /orders/{id}` (only before production) |
| Push tracking | Shopify `fulfillmentCreate` (`fulfillmentCreateV2` is deprecated) on the order's fulfillment order, with `trackingInfo { company, number, url }`. Set `notifyCustomer: true` explicitly, because it defaults to `false`. |

### 5.4 Limits to design around
- **Shopify GraphQL:** cost-based throttling. Read
  `extensions.cost.throttleStatus` on every response and back off before
  hitting zero. Use bulk operations for catalog-wide reads.
- **Shopify products:** at most 3 options and, by default, 2,048 variants per
  product. In practice Printful's limit of 100 sync variants per product is
  the one you'll hit first.
- **Shopify variant creation:** once a store has 500,000 variants, it can
  create at most 10,000 new variants per day. Shopify Plus stores are exempt.
  This only matters for a very large catalog.
- **Printful general:** 120 requests per minute per store, over a rolling
  60-second window. Over the limit you get `429` with `Retry-After`. Read
  `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`
  instead of hardcoding the limit, since some accounts have higher agreed
  limits. v2 uses a leaky bucket with the same default of about 120 per
  minute.
- **Printful mockup generator (v1):** 10 requests per 60 seconds for
  established stores and 2 per 60 seconds for new stores, with a 60-second
  lockout if exceeded. There's also a cap of 20,000 generated files per
  account per 24 hours.
- **Printful sync variant updates:** 10 requests per 60 seconds, with a
  60-second lockout (see 5.2).
- **Webhook timeouts:** Shopify allows 1 second to connect and 5 seconds for
  the whole request, and treats any non-2xx (including 3xx) as a failure.
  Acknowledge first, then process from a queue.

---

## 6. Automation rules

Rules use a trigger → condition → action form and can be turned on or off
without a deploy.

```yaml
# ── Ideas and designs ─────────────────────────────────────────────
- id: auto_approve_high_priority_ideas
  on: idea.created
  if: "idea.priority >= 60 && !containsAny(idea.title, niche.blocked_terms)"
  do: [ set_status: approved ]

- id: run_design_qa
  on: design.uploaded
  do: [ enqueue: design_qa_job ]          # checks sizes against Printful printfile specs

- id: qa_fail_to_review
  on: design.qa_completed
  if: "!design.qa.passed"
  do: [ set_status: needs_review, notify: design_qa_failed ]

- id: upload_files_to_printful
  on: design.qa_completed
  if: "design.qa.passed"
  do: [ printful.upload_files ]           # POST /files per placement → design.files_uploaded

# ── Products ──────────────────────────────────────────────────────
- id: fan_out_products
  on: design.files_uploaded
  do:
    - for_each_blank_in: catalog_set.default_apparel
      variants: "blank.variants.filter(v => v.in_stock && (isDark(v.color_hex) ? design.dark_bg_ok : design.light_bg_ok))"
      create: product

- id: mockups
  on: product.created
  do: [ printful.create_mockup_task, poll_until_complete, upload_media_to_shopify, apply_pricing_rule ]

- id: create_shopify_draft
  on: product.mockups_generated
  do:
    - generate_copy: { inputs: [idea.concept, niche.keywords], seo_title_max: 70, seo_desc_max: 320 }
    - trademark_scan: [title, body_html, tags]   # any hit → needs_review
    - shopify.product_set: { status: DRAFT }
    - shopify.collection_add: niche.shopify_collection_id

- id: link_to_printful                   # A only
  on: schedule.every_10_minutes
  if: "product.status == 'linking'"
  do:
    - printful.get_sync_product: "@{product.shopify_product_numeric_id}"   # 404 until imported
    - if: "imported"
      do: [ enqueue: { job: put_sync_variants, rate_limit: "10/60s" } ]  # catalog variant + files per variant

- id: link_timeout
  on: schedule.hourly
  if: "product.status == 'linking' && product.updated_age_minutes > 360"  # import can take hours
  do: [ set_status: link_failed, notify: product_link_failed ]

- id: activate_when_fully_synced
  on: printful.sync_variants_linked
  if: "product.variants.every(v => v.sync_status == 'synced')"
  do: [ shopify.product_update: { status: ACTIVE }, shopify.publish: online_store ]

# ── Stock and cost ────────────────────────────────────────────────
- id: out_of_stock_variant
  on: printful.catalog_stock_updated
  do: [ disable_matching_shopify_variants ]   # set inventory policy so it can't be bought

- id: reprice_on_cost_change
  on: printful.cost_changed
  do: [ recompute_prices_for_blank, shopify.bulk_update_prices ]

# ── Orders (A: watch and alert) ───────────────────────────────────
- id: mirror_order
  on: shopify.orders_paid
  do: [ create_order_mirror ]

- id: risky_order_hold
  on: shopify.orders_paid
  if: "order.risk_recommendation in ['INVESTIGATE', 'CANCEL']"
  do: [ notify: order_risky ]   # In A, cancel in Printful before production if the order is fraud

- id: order_not_imported
  on: schedule.hourly
  if: "order.status == 'paid' && order.age_minutes > 30 && !order.printful_order_id"
  do: [ set_status: not_imported, notify: order_not_imported ]

- id: order_failed_or_held
  on: [printful.order_failed, printful.order_put_hold, printful.order_put_hold_approval]
  do: [ set_status: needs_review, notify: { template: printful_order_problem, include: reason } ]

- id: record_shipment
  on: printful.shipment_sent
  do: [ create_shipment, update_order_status ]

- id: verify_tracking_reached_shopify
  on: schedule.hourly
  if: "shipment.age_minutes > 60 && !shipment.shopify_fulfillment_id"
  do: [ notify: tracking_not_synced ]

# ── Orders (B: drive) ─────────────────────────────────────────────
- id: submit_to_printful                 # B only
  on: shopify.orders_paid
  if: "order.risk_recommendation in ['ACCEPT', 'NONE']"
  do:
    - printful.estimate_costs
    - if: "printful_costs.total <= order.totals.total * 0.75"
      do: [ printful.create_order: { confirm: true } ]
    - else:
      do: [ printful.create_order: { confirm: false }, set_status: on_hold, notify: cost_too_high ]

- id: push_tracking                      # B only
  on: printful.shipment_sent
  do: [ shopify.fulfillment_create: { notify_customer: true } ]

- id: cancel_at_printful                 # B only
  on: shopify.orders_cancelled
  if: "order.printful_status in ['draft','pending','onhold']"
  do: [ printful.cancel_order ]

# ── After the sale ────────────────────────────────────────────────
- id: review_request
  on: printful.shipment_delivered
  do: [ schedule: { in: 3d, action: email_customer, template: review_request } ]

- id: returned_package
  on: printful.shipment_returned
  do: [ open_issue: returned_to_sender, notify: package_returned ]
  # Get a corrected address and reship within 30 days, or Printful donates it.

- id: claim_deadline_warning
  on: schedule.daily
  if: "issue.status == 'open' && !issue.printful_report_ref && issue.claim_deadline - today <= 5"
  do: [ notify: { template: claim_deadline_soon, include: [order_id, claim_deadline] } ]

- id: retire_dead_products
  on: schedule.daily
  if: "product.age_days > 90 && product.stats.sessions_30d < 20 && product.stats.orders_total == 0"
  do: [ shopify.product_update: { status: ARCHIVED } ]
```

---

## 7. Storage layout

### Relational tables (Postgres)
```
niches, ideas, designs, design_files,
blanks, blank_variants, blank_placements,
products, product_variants, mockups, pricing_rules,
orders, order_line_items, shipments, issues,
events, rules, rule_runs, webhook_deliveries
```

Unique constraints:
- `orders (shopify_order_id)`
- `product_variants (shopify_variant_id)`, `product_variants (sku)`
- `product_variants (printful_sync_variant_id)` where not null
- `products (shopify_product_id)`
- `shipments (printful_shipment_id)`
- `webhook_deliveries (source, external_id)`: Shopify `X-Shopify-Webhook-Id`, Printful order ID + type + timestamp

### Object storage
```
pod-assets/
  designs/{design_id}/v{version}/{placement}.png   # the source_url Printful fetches
  mockups/{product_id}/{color}_{style}.jpg          # copied from Printful's temporary URLs
  issues/{issue_id}/{n}.jpg
```

---

## 8. Metrics to track

| Metric                     | Formula / source                                         |
|----------------------------|----------------------------------------------------------|
| Idea → live rate           | active products ÷ approved ideas                         |
| Time to live               | `product.activated_at − idea.created_at`                 |
| Product conversion         | orders ÷ sessions (Shopify analytics, per product)       |
| Gross margin per order     | `order.total − tax − printful_costs.total − payment fees − refunds` |
| Printful lead time         | `shipped_at − printful order created`                    |
| Issue rate                 | issues ÷ shipped orders (per blank, per placement)       |
| Unsynced-order rate        | orders hitting `not_imported` or `order_failed` ÷ paid orders |
| Manual-touch rate          | entities that hit `needs_review` ÷ total                 |

The manual-touch rate shows how automated the pipeline really is. Aim to keep
it under 5%.

---

## 9. Guardrails

- **Never sell what can't be printed.** Products stay Shopify `DRAFT` until
  every variant is synced in Printful. An unsynced variant means Printful won't
  fulfill the order, and the customer has paid for nothing.
- **Trademark / IP:** designs, titles, descriptions and tags are checked against
  `niche.blocked_terms` and a global trademark list before `productSet`. Any
  hit sends the item to `needs_review`. Printful also rejects some IP on its
  side; treat an `order_failed` with a content reason as a takedown signal for
  the product.
- **Spend caps:** a daily cap on Printful order value [B only], and on paid
  generation (AI images). Hitting a cap pauses the related rules and alerts.
  In A, Printful charges your billing method for each order it imports, and
  nothing in this system can block that. The alert rules are your control.
  Printful's dashboard order-confirmation settings may add one, but they're
  documented in its help center, which this check couldn't read.
- **Webhook security:**
  - Shopify: verify `X-Shopify-Hmac-SHA256` (base64 HMAC-SHA256 of the raw,
    unparsed body with the app's client secret) with a timing-safe compare
    before parsing. Deduplicate on `X-Shopify-Webhook-Id`.
  - Printful v2: compute HMAC-SHA256 of the event body with the
    configuration's secret key and compare it to the hex value in
    `x-pf-webhook-signature`. `x-pf-webhook-public-key` (base64) says which
    configuration sent it. The API returns `secret_key` as hex, so decode it
    to bytes before using it as the HMAC key. Reject events with a missing or
    invalid signature.
  - Printful v1 (if you use it at all): it's unsigned. Put a long random
    secret in the URL path, and re-fetch the order from the API before acting
    on the event.
  - Return 2xx right away and process from a queue.
- **PII:** in A, don't store customer addresses at all. In B, store only what
  the Printful order needs and delete it 90 days after the order closes. Never
  write addresses into `events.payload`.
- **Manual edits:** someone editing a product in the Shopify admin can break
  the variant mapping. `PRODUCTS_UPDATE` re-checks SKUs and option values
  against `product_variants` and flags drift.
- **Dry-run mode:** every rule supports `dry_run: true`. In dry-run it logs the
  calls it would make to Shopify and Printful without making them. Use it for
  new rules before turning them on. Use a Shopify development store and a
  separate Printful test store for end-to-end tests.
