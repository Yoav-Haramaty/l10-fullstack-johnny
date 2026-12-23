# The round trip of one question

```mermaid
sequenceDiagram
    actor Phone as Phone (guest)
    participant Pages as Cloudflare Pages<br/>dining room, site/index.html
    participant Worker as Cloudflare Worker<br/>kitchen, worker/worker.js
    Phone->>Pages: GET / (pages.dev)
    Pages-->>Phone: HTML + CSS + JavaScript
    Note over Phone: Tap the "any nuts?" button
    Phone->>Worker: fetch GET /?dish=1 (workers.dev)
    Worker-->>Phone: JSON { dish, from, nuts, answer } + CORS header
    Note over Phone: The answer is stamped on the ticket
```

The page is served by Pages, but the question goes **straight from the phone's browser to the Worker**.
These are two different origins, so the Worker must send `Access-Control-Allow-Origin`.

# The tunnel

```mermaid
flowchart LR
    Phone[Phone on mobile data] -->|https| CF[Cloudflare<br/>random trycloudflare.com address]
    CF <-->|connection opened from the inside| T[cloudflared on my laptop]
    T --> S[python http.server<br/>127.0.0.1:8080, only the local folder]
```
