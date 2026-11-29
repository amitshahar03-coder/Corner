# Print-on-Demand Automation Schema

A data model and pipeline spec for running a print-on-demand (POD) store with as
little manual work as possible: an idea becomes a design, the design becomes
products and listings, and orders go to the print provider and then to the
customer with no hand-offs.

The schema doesn't depend on any one vendor. Print providers (Printful,
Printify, Gelato and similar) and sales channels (Shopify, Etsy, WooCommerce and
similar) connect through adapters, described in section 5.

---

## 1. Pipeline overview

```
 Idea ──► Design ──► Mockups ──► Product ──► Listing(s) ──► Order ──► Fulfillment ──► Delivered
  │         │           │           │            │             │            │
  ▼         ▼           ▼           ▼            ▼             ▼            ▼
 research  QA checks  auto-gen   variants &   per-channel   routing &    tracking sync,
 scoring   (DPI, IP)  per blank  pricing      SEO copy      payment      review request
```

Every arrow is an **event** (section 4). Every box is an **entity** with a
**status** field (section 3). Automation rules (section 6) listen for events
and move entities forward. A human steps in only when a rule sends work to
`needs_review`.

---

## 2. Entities

All entities share these base fields:

| Field        | Type              | Notes                                   |
|--------------|-------------------|-----------------------------------------|
| `id`         | string (ULID)     | Sortable, globally unique               |
| `created_at` | ISO-8601 datetime |                                         |
| `updated_at` | ISO-8601 datetime |                                         |
| `status`     | enum              | Per-entity state machine (section 3)    |
| `tags`       | string[]          | Free-form (niche, season, campaign)     |
| `meta`       | object            | Adapter-specific extras, never relied on by core logic |

### 2.1 `Niche`
The audience or theme that ideas are grouped under.

| Field            | Type     | Notes                                              |
|------------------|----------|----------------------------------------------------|
| `name`           | string   | e.g. "Nurses humor", "Minimalist hiking"           |
| `keywords`       | string[] | Seed keywords for research and SEO                 |
| `audience_notes` | string   |                                                    |
| `score`          | number   | 0–100, from demand/competition research            |
| `blocked_terms`  | string[] | Trademarked or banned words for this niche         |

### 2.2 `Idea`
| Field            | Type      | Notes                                             |
|------------------|-----------|---------------------------------------------------|
| `niche_id`       | ref Niche |                                                   |
| `title`          | string    | Working title / slogan                            |
| `concept`        | string    | Short brief for the designer or generator         |
| `source`         | enum      | `manual` \| `trend_feed` \| `ai_generated` \| `customer_request` |
| `demand_score`   | number    | 0–100                                             |
| `competition`    | number    | 0–100 (higher = more crowded)                     |
| `priority`       | number    | Computed: `demand_score * (1 - competition/100)`  |

### 2.3 `Design`
| Field            | Type        | Notes                                           |
|------------------|-------------|-------------------------------------------------|
| `idea_id`        | ref Idea    |                                                 |
| `version`        | integer     | Bumped on every revision                        |
| `files`          | DesignFile[]| One per print area / color variant              |
| `palette`        | string[]    | Hex colors, used for blank-color matching       |
| `light_bg_ok`    | boolean     | Readable on light blanks                        |
| `dark_bg_ok`     | boolean     | Readable on dark blanks                         |
| `qa`             | QAResult    | See below                                       |
| `license`        | enum        | `original` \| `licensed` \| `public_domain`     |

`DesignFile`:
```json
{
  "url": "s3://pod-assets/designs/01J.../front.png",
  "print_area": "front",          // front | back | sleeve_left | wrap | ...
  "width_px": 4500,
  "height_px": 5400,
  "dpi": 300,
  "format": "png",
  "transparent": true,
  "checksum_sha256": "..."
}
```

`QAResult`:
```json
{
  "passed": false,
  "checks": [
    { "name": "min_dpi",          "passed": true,  "value": 300 },
    { "name": "transparent_bg",   "passed": true  },
    { "name": "trademark_scan",   "passed": false, "hits": ["<term>"] },
    { "name": "text_spellcheck",  "passed": true  },
    { "name": "edge_safety",      "passed": true,  "margin_px": 120 }
  ],
  "reviewed_by": null
}
```

### 2.4 `Blank`
A base product from a provider's catalog (e.g. "Bella+Canvas 3001 tee").

| Field              | Type      | Notes                                         |
|--------------------|-----------|-----------------------------------------------|
| `provider`         | enum      | `printful` \| `printify` \| `gelato` \| ...   |
| `provider_sku`     | string    | Provider's catalog ID                         |
| `category`         | enum      | `tshirt` \| `hoodie` \| `mug` \| `poster` \| `tote` \| `sticker` \| `phone_case` \| ... |
| `print_areas`      | PrintArea[] | Name + pixel dimensions + DPI requirement   |
| `colors`           | string[]  |                                               |
| `sizes`            | string[]  |                                               |
| `base_cost`        | Money     | Per variant where it varies (size surcharges) |
| `shipping_profile` | object    | Cost by region, first item / additional item  |
| `avg_production_days` | number |                                               |

### 2.5 `Product`
One design applied to one blank, with its sellable variants.

| Field          | Type            | Notes                                         |
|----------------|-----------------|-----------------------------------------------|
| `design_id`    | ref Design      |                                               |
| `blank_id`     | ref Blank       |                                               |
| `variants`     | Variant[]       | color × size combos actually offered          |
| `mockups`      | Mockup[]        | Generated images, one primary                 |
| `pricing_rule` | ref PricingRule |                                               |

`Variant`:
```json
{
  "sku": "NRS-COFFEE-TEE-BLK-M",
  "color": "black",
  "size": "M",
  "cost": { "amount": 11.95, "currency": "USD" },
  "price": { "amount": 24.99, "currency": "USD" },
  "provider_variant_id": "4017",
  "enabled": true
}
```

### 2.6 `Listing`
How a product appears on one sales channel. A product can have many listings.

| Field              | Type         | Notes                                      |
|--------------------|--------------|--------------------------------------------|
| `product_id`       | ref Product  |                                            |
| `channel`          | enum         | `shopify` \| `etsy` \| `woocommerce` \| `amazon_merch` \| ... |
| `channel_listing_id` | string     | Set after publish                          |
| `title`            | string       | Channel-specific length limits apply       |
| `description`      | string (md)  |                                            |
| `seo_tags`         | string[]     | Etsy max 13, each ≤ 20 chars               |
| `collections`      | string[]     |                                            |
| `price_override`   | Money?       | Channel-specific pricing (fee offset)      |
| `stats`            | object       | views, favorites, conversions (synced)     |

### 2.7 `Order`
| Field              | Type          | Notes                                     |
|--------------------|---------------|-------------------------------------------|
| `channel`          | enum          |                                           |
| `channel_order_id` | string        | Idempotency key for ingest                |
| `customer`         | Customer      | name, email, shipping address             |
| `line_items`       | LineItem[]    | sku, qty, unit_price, listing_id          |
| `totals`           | object        | subtotal, shipping, tax, discounts, total |
| `fulfillments`     | ref Fulfillment[] | Split if items go to different providers |
| `risk_flags`       | string[]      | `address_unverified`, `high_value`, `fraud_score_high` |

### 2.8 `Fulfillment`
| Field               | Type     | Notes                                     |
|---------------------|----------|-------------------------------------------|
| `order_id`          | ref Order|                                           |
| `provider`          | enum     |                                           |
| `provider_order_id` | string   |                                           |
| `items`             | LineItem[] |                                         |
| `cost`              | Money    | Production + shipping actually charged    |
| `carrier`           | string   |                                           |
| `tracking_number`   | string   |                                           |
| `tracking_url`      | string   |                                           |
| `shipped_at`        | datetime |                                           |
| `delivered_at`      | datetime |                                           |

### 2.9 `PricingRule`
```json
{
  "id": "pr_default_apparel",
  "strategy": "target_margin",       // target_margin | fixed_markup | fixed_price
  "target_margin_pct": 40,
  "min_profit": { "amount": 6.00, "currency": "USD" },
  "channel_fee_pct": { "etsy": 9.5, "shopify": 2.9 },
  "round_to": 0.99,                  // 23.41 → 23.99
  "size_surcharge_passthrough": true
}
```

Price formula (`target_margin`):
```
raw   = (cost + channel_fixed_fee) / (1 - target_margin - channel_fee_pct)
price = max(raw, cost + min_profit) → round up to .round_to
```

### 2.10 `Issue`
Covers returns, reprints, and complaints.

| Field         | Type          | Notes                                           |
|---------------|---------------|-------------------------------------------------|
| `order_id`    | ref Order     |                                                 |
| `type`        | enum          | `misprint` \| `damaged` \| `lost` \| `wrong_item` \| `size_exchange` \| `other` |
| `evidence`    | string[]      | Photo URLs from customer                        |
| `resolution`  | enum          | `reprint` \| `refund` \| `partial_refund` \| `denied` |
| `provider_claim_id` | string  | When provider is at fault                       |

---

## 3. State machines

### Idea
```
new ─► researching ─► approved ─► in_design ─► done
                 └──► rejected
```

### Design
```
draft ─► qa_pending ─► qa_passed ─► published
              │
              └──► qa_failed ─► needs_review ─► draft (v+1) | archived
```

### Product
```
building ─► mockups_ready ─► priced ─► active ─► paused | retired
```

### Listing
```
draft ─► publishing ─► live ─► paused ─► live
               │                └─► removed
               └──► publish_failed ─► (retry ×3) ─► needs_review
```

### Order
```
received ─► validated ─► routed ─► in_production ─► shipped ─► delivered ─► closed
     │           │                                       │
     │           └──► on_hold (risk/address) ─► validated | cancelled
     └──► cancelled                                      └──► issue_open ─► closed
```

### Fulfillment
```
pending ─► submitted ─► accepted ─► printing ─► shipped ─► delivered
                  └──► rejected ─► needs_review
```

---

## 4. Events

Each event is written to an append-only log and passed to the rule engine.

```json
{
  "event_id": "evt_01J...",
  "type": "order.received",
  "occurred_at": "2026-11-29T14:03:11Z",
  "entity": { "kind": "order", "id": "ord_01J..." },
  "source": "shopify_webhook",
  "payload": { },
  "idempotency_key": "shopify:5583920044"
}
```

| Event                         | Emitted when                                   |
|-------------------------------|------------------------------------------------|
| `idea.created`                | Manual entry, trend feed, AI generator         |
| `idea.approved`               | Priority ≥ threshold or manual approve         |
| `design.uploaded`             | New file / version saved                       |
| `design.qa_completed`         | QA job finished (pass or fail)                 |
| `product.created`             | Design × blank combination made                |
| `product.mockups_generated`   | Provider mockup API returned                   |
| `listing.published`           | Channel confirmed publish                      |
| `listing.publish_failed`      | Channel API error                              |
| `listing.stats_synced`        | Nightly stats pull                             |
| `order.received`              | Channel webhook                                |
| `order.validated`             | Address + risk checks done                     |
| `fulfillment.submitted`       | Sent to provider                               |
| `fulfillment.status_changed`  | Provider webhook (printing, shipped, ...)      |
| `fulfillment.delivered`       | Carrier tracking says delivered                |
| `issue.opened`                | Customer message classified as a problem       |
| `cost.changed`                | Provider catalog price changed                 |

---

## 5. Integration adapters

Each provider and channel is wrapped in an adapter that implements a fixed
interface. Core logic never calls a vendor API directly.

### Provider adapter
```ts
interface ProviderAdapter {
  name: string;
  syncCatalog(): Promise<Blank[]>;
  generateMockups(design: Design, blank: Blank, colors: string[]): Promise<Mockup[]>;
  createProduct(product: Product): Promise<{ providerProductId: string }>;
  submitOrder(f: Fulfillment): Promise<{ providerOrderId: string; cost: Money }>;
  cancelOrder(providerOrderId: string): Promise<void>;
  parseWebhook(req: RawRequest): ProviderEvent;   // verifies signature
  fileClaim(issue: Issue): Promise<{ claimId: string }>;
}
```

### Channel adapter
```ts
interface ChannelAdapter {
  name: string;
  publishListing(l: Listing, p: Product): Promise<{ channelListingId: string }>;
  updateListing(l: Listing): Promise<void>;
  removeListing(channelListingId: string): Promise<void>;
  syncStats(since: Date): Promise<ListingStats[]>;
  parseOrderWebhook(req: RawRequest): Order;       // verifies signature
  pushTracking(order: Order, f: Fulfillment): Promise<void>;
  limits: { titleMax: number; tagsMax: number; tagLenMax: number; imagesMax: number };
}
```

---

## 6. Automation rules

Rules use a trigger → condition → action form so they can be kept as data and
turned on or off without a deploy.

```yaml
- id: auto_approve_high_priority_ideas
  on: idea.created
  if: "idea.priority >= 60 && !niche.blocked_terms.some(t => idea.title.includes(t))"
  do: [ set_status: approved ]

- id: run_design_qa
  on: design.uploaded
  do: [ enqueue: design_qa_job ]

- id: qa_fail_to_review
  on: design.qa_completed
  if: "!design.qa.passed"
  do: [ set_status: needs_review, notify: { channel: email, template: design_qa_failed } ]

- id: fan_out_products
  on: design.qa_completed
  if: "design.qa.passed"
  do:
    - for_each_blank_in: catalog_set.default_apparel
      if: "(blank.color_is_dark ? design.dark_bg_ok : design.light_bg_ok)"
      create: product

- id: auto_mockups
  on: product.created
  do: [ provider.generate_mockups, apply_pricing_rule ]

- id: auto_publish
  on: product.mockups_generated
  do:
    - generate_copy: { model: llm, inputs: [idea.concept, niche.keywords], per_channel: true }
    - create_listing: { channels: [shopify, etsy] }
    - channel.publish

- id: publish_retry
  on: listing.publish_failed
  if: "listing.meta.retry_count < 3"
  do: [ retry_after: "2^retry_count * 5m" ]

- id: validate_order
  on: order.received
  do: [ verify_address, score_fraud ]
  then:
    - if: "order.risk_flags.length == 0"
      do: [ set_status: validated ]
    - else:
      do: [ set_status: on_hold, notify: { template: order_on_hold } ]

- id: route_and_submit
  on: order.validated
  do:
    - split_by_provider          # one Fulfillment per provider
    - provider.submit_order

- id: sync_tracking
  on: fulfillment.status_changed
  if: "fulfillment.status == 'shipped'"
  do: [ channel.push_tracking, email_customer: shipped ]

- id: review_request
  on: fulfillment.delivered
  do: [ schedule: { in: 5d, action: email_customer, template: review_request } ]

- id: reprice_on_cost_change
  on: cost.changed
  do: [ recompute_prices_for_blank, channel.update_listing ]

- id: retire_dead_listings
  on: schedule.daily
  if: "listing.age_days > 90 && listing.stats.views_30d < 20 && listing.stats.sales_total == 0"
  do: [ set_status: paused ]

- id: misprint_auto_reprint
  on: issue.opened
  if: "issue.type in ['misprint','damaged'] && issue.evidence.length > 0"
  do: [ provider.file_claim, create_reprint_fulfillment ]
```

---

## 7. Storage layout

### Relational tables (Postgres)
```
niches, ideas, designs, design_files, blanks, blank_variants,
products, product_variants, mockups, pricing_rules,
listings, listing_stats_daily,
orders, order_line_items, fulfillments, fulfillment_items,
issues, events, rules, rule_runs
```

Key indexes and constraints:
- `orders (channel, channel_order_id)` UNIQUE, for webhook idempotency
- `events (idempotency_key)` UNIQUE
- `product_variants (sku)` UNIQUE
- `listings (channel, channel_listing_id)` UNIQUE
- `fulfillments (provider, provider_order_id)` UNIQUE

### Object storage
```
pod-assets/
  designs/{design_id}/v{version}/{print_area}.png
  mockups/{product_id}/{color}_{view}.jpg
  issues/{issue_id}/{n}.jpg
```

---

## 8. Metrics to track

| Metric                     | Formula                                              |
|----------------------------|------------------------------------------------------|
| Idea → live rate           | live listings ÷ approved ideas                       |
| Time to live               | `listing.published_at − idea.created_at`             |
| Listing conversion         | orders ÷ views (per listing, per channel)            |
| Gross margin per order     | `order.total − Σ fulfillment.cost − channel fees`    |
| Fulfillment lead time      | `shipped_at − submitted_at`                          |
| Issue rate                 | issues ÷ delivered orders (per provider, per blank)  |
| Manual-touch rate          | entities that hit `needs_review` ÷ total             |

The manual-touch rate shows how automated the pipeline really is. Aim to keep
it under 5%.

---

## 9. Guardrails

- **Trademark / IP:** every design and every generated title or tag is checked
  against `niche.blocked_terms` and a global trademark list before publish.
  Any hit sends the item to `needs_review`. Nothing is published automatically
  past a hit.
- **Spend caps:** daily caps on provider order value and on paid generation
  (AI images, mockups). When a cap is hit, the related rules pause.
- **Webhooks:** verify every signature, deduplicate by idempotency key, and
  return 2xx right away. Do the work in a background queue.
- **PII:** customer addresses live only in `orders`. Delete them after the
  channel's retention period (for example 90 days after `closed`). Never write
  them to `events.payload`.
- **Dry-run mode:** every rule supports `dry_run: true`. In dry-run it logs the
  actions it would take but doesn't call vendor APIs. Use it for new rules
  before turning them on.
