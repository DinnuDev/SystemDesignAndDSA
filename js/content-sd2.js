/* More system design lessons */
window.ARCHIVE.lessons.push(
/* ───── Fundamentals ───── */
{
  id: 'networking', folder: 'f-fundamentals', title: 'Networking: DNS, TCP & HTTP', mins: 12, level: 'Beginner', lab: 'flow',
  tags: 'dns tcp udp tls http https http2 http3 quic handshake osi',
  summary: 'What happens between typing a URL and seeing a page — and where the latency hides.',
  hint: 'Step through a DNS lookup, then a TCP + TLS + HTTP exchange. Count the round trips.',
  body: `
<h3>DNS: names to addresses</h3>
<p>Your browser and OS check their caches first. On a miss, a <b>recursive resolver</b> (your ISP's, or one like 1.1.1.1) walks the hierarchy: a <b>root server</b> refers it to the <b>.com TLD servers</b>, which refer it to the domain's <b>authoritative server</b>, which returns the IP address with a <b>TTL</b>. Every layer caches the answer, so most lookups take a few milliseconds. DNS is also a load-balancing tool: it can return different IPs by region (GeoDNS) or rotate several IPs.</p>
<h3>TCP vs UDP</h3>
<ul><li><b>TCP</b> gives a reliable, ordered byte stream: handshake, acknowledgements, retransmission and congestion control. Costs one round trip to open.</li><li><b>UDP</b> sends independent packets with no guarantees and no handshake — used by DNS, video calls, games and QUIC, which builds its own reliability on top.</li></ul>
<h3>TLS and HTTP</h3>
<p>HTTPS adds a TLS handshake to agree on encryption keys and verify the server's certificate — one extra round trip with TLS 1.3. HTTP then carries requests and responses: methods (GET, POST, PUT, DELETE), status codes (2xx success, 3xx redirect, 4xx client error, 5xx server error), and headers for caching, cookies and content type.</p>
<ul><li><b>HTTP/1.1</b>: one request at a time per connection, so browsers open several.</li><li><b>HTTP/2</b>: many requests multiplexed on one connection, header compression.</li><li><b>HTTP/3</b>: runs on QUIC over UDP, merges transport and TLS handshakes and avoids head-of-line blocking when packets are lost.</li></ul>
<p>Round trips dominate latency far from the server — which is why connection reuse, CDNs and fewer requests matter.</p>`,
  cx: [['Layer', 'Protocol', 'Job'], ['Application', 'HTTP, DNS, gRPC', 'What is being asked for'], ['Security', 'TLS', 'Encryption and identity'], ['Transport', 'TCP, UDP, QUIC', 'Delivery between processes'], ['Network', 'IP', 'Routing between machines']],
  keys: ['DNS resolves names through root → TLD → authoritative servers, cached by TTL.', 'TCP is reliable and ordered; UDP is fast and fire-and-forget.', 'TLS 1.3 adds one round trip; HTTP/3 merges handshakes over QUIC.', 'Reuse connections — round trips are the hidden cost.'],
  quiz: [
    { q: 'Which server finally returns the IP address for example.com?', o: ['The root server', 'The .com TLD server', 'The authoritative name server for example.com', 'The CDN'], a: 2, why: 'Root and TLD servers only refer the resolver onward.' },
    { q: 'Why does HTTP/3 use QUIC over UDP?', o: ['UDP is encrypted by default', 'To combine handshakes and avoid TCP head-of-line blocking', 'Because TCP cannot carry HTTP', 'To remove the need for DNS'], a: 1, why: 'QUIC implements reliability per stream on top of UDP, so one lost packet does not stall every stream.' }
  ],
  flow: {
    nodes: { client: ['Browser', 'your laptop', 0, .45, 'client'], resolver: ['Resolver', 'ISP / 1.1.1.1', .33, 0], root: ['Root server', '“.”', .66, 0, 'ext'], tld: ['.com TLD', 'gTLD servers', 1, 0, 'ext'], auth: ['Authoritative', 'ns1.example.com', 1, .55, 'ext'], server: ['Web server', 'example.com', .5, 1] },
    scenarios: [
      { name: 'DNS lookup', intro: 'Browser and OS caches missed. The browser needs an IP address for example.com.', steps: [['client', 'resolver', 'example.com?', 'The stub resolver asks the recursive resolver.'], ['resolver', 'root', 'example.com?', 'Resolver starts at a root server.'], ['root', 'resolver', 'ask the .com servers', 'Roots only know who runs each top-level domain.'], ['resolver', 'tld', 'example.com?', ''], ['tld', 'resolver', 'ask ns1.example.com', 'The TLD knows which name servers are authoritative for the domain.'], ['resolver', 'auth', 'example.com?', ''], ['auth', 'resolver', '203.0.113.10, TTL 3600', 'The authoritative answer, valid for an hour.'], ['resolver', 'client', '203.0.113.10', 'Cached at every level — the next lookup skips steps 2–7.']] },
      { name: 'TCP + TLS + HTTP', intro: 'Now the browser connects to 203.0.113.10 over HTTPS.', steps: [['client', 'server', 'SYN', 'TCP handshake begins.'], ['server', 'client', 'SYN-ACK', ''], ['client', 'server', 'ACK', 'One round trip: connection open.'], ['client', 'server', 'ClientHello + key share', 'TLS 1.3 starts.'], ['server', 'client', 'ServerHello + certificate', 'Browser verifies the certificate chain.'], ['client', 'server', 'Finished', 'A second round trip: traffic is now encrypted.'], ['client', 'server', 'GET /index.html', 'Third round trip: the actual request.'], ['server', 'client', '200 OK + HTML', 'With HTTP/2 the same connection then carries CSS, JS and images in parallel.']] }
    ]
  }
},
{
  id: 'api-design', folder: 'f-fundamentals', title: 'API design: REST, GraphQL & gRPC', mins: 11, level: 'Intermediate', lab: 'flow',
  tags: 'api rest graphql grpc pagination versioning idempotent http methods',
  summary: 'How clients talk to services, and how the shape of an API changes round trips and coupling.',
  hint: 'Compare the round trips REST, GraphQL and gRPC need to load the same screen.',
  body: `
<h3>REST</h3>
<p>Resources are nouns at URLs (<code>/users/42/posts</code>); HTTP methods are verbs. <code>GET</code> reads and is cacheable; <code>PUT</code> and <code>DELETE</code> are <b>idempotent</b> (repeating them has the same effect); <code>POST</code> creates and is not. Simple, cache-friendly and universal — but a screen may need several round trips, and endpoints often return more fields than the client needs.</p>
<h3>GraphQL</h3>
<p>One endpoint; the client sends a query describing exactly the shape it wants and gets that shape back in one response. Great for varied front ends and mobile. Costs: harder HTTP caching, the N+1 resolver problem (solved with batching such as DataLoader), and the need to limit expensive queries.</p>
<h3>gRPC</h3>
<p>Remote procedure calls defined in Protocol Buffers, sent as compact binary over HTTP/2 with generated, typed clients and streaming. The usual choice between internal services; browsers need a proxy.</p>
<h3>Design habits that age well</h3>
<ul><li><b>Pagination:</b> cursor-based (<code>?after=abc</code>) is stable under inserts; offset pagination gets slow and skips items.</li><li><b>Versioning:</b> <code>/v2/</code> or a header; add fields, don't change their meaning.</li><li><b>Idempotency keys</b> on POSTs that move money, so retries are safe.</li><li>Consistent errors, rate limits, and auth on every endpoint.</li></ul>`,
  cx: [['', 'REST', 'GraphQL', 'gRPC'], ['Transport', 'HTTP/1.1 or 2, JSON', 'HTTP, JSON', 'HTTP/2, protobuf'], ['Round trips per screen', 'Often several', 'One', 'One per call'], ['HTTP caching', 'Easy', 'Hard', 'N/A'], ['Best fit', 'Public APIs', 'Rich clients', 'Service-to-service']],
  keys: ['REST: resources + HTTP verbs; GET/PUT/DELETE are idempotent.', 'GraphQL: one query, exact shape, watch N+1 and cost.', 'gRPC: typed binary RPC for internal traffic.', 'Use cursor pagination, versioning and idempotency keys.'],
  quiz: [
    { q: 'Which HTTP method is NOT idempotent?', o: ['GET', 'PUT', 'DELETE', 'POST'], a: 3, why: 'Repeating a POST usually creates another resource.' },
    { q: 'Why prefer cursor pagination for an infinite feed?', o: ['It uses less JSON', 'Items inserted while scrolling do not cause duplicates or skips, and deep pages stay fast', 'It needs no database index', 'It works without HTTPS'], a: 1, why: 'A cursor marks a position in the data, not a row count.' }
  ],
  flow: {
    nodes: { client: ['Mobile app', 'profile screen', 0, .5, 'client'], api: ['API server', '', .45, .5], users: ['Users', 'data source', 1, 0, 'store'], posts: ['Posts', 'data source', 1, .5, 'store'], comments: ['Comments', 'data source', 1, 1, 'store'] },
    scenarios: [
      { name: 'REST', intro: 'The screen shows a user, their posts and the comments on the latest post.', steps: [['client', 'api', 'GET /users/42', ''], ['api', 'users', 'load user', ''], ['api', 'client', '200 user (all fields)', 'Round trip 1 — and probably fields the screen never shows.'], ['client', 'api', 'GET /users/42/posts', ''], ['api', 'posts', 'load posts', ''], ['api', 'client', '200 posts', 'Round trip 2.'], ['client', 'api', 'GET /posts/7/comments', ''], ['api', 'comments', 'load comments', ''], ['api', 'client', '200 comments', 'Round trip 3. On a 150 ms mobile link that is half a second of waiting.']] },
      { name: 'GraphQL', intro: 'Same screen, one query: user { name, posts(first: 5) { title, comments { text } } }', steps: [['client', 'api', 'POST /graphql (query)', 'One request describing the whole shape.'], ['api', 'users', 'resolve user', ''], ['api', 'posts', 'resolve posts', ''], ['api', 'comments', 'resolve comments (batched)', 'Batch these lookups or you hit the N+1 problem.'], ['api', 'client', '200 exactly that shape', 'One round trip, no over-fetching.']] },
      { name: 'gRPC', intro: 'Service-to-service call with a generated client.', steps: [['client', 'api', 'GetProfile(id=42)', 'Binary protobuf over a long-lived HTTP/2 connection.'], ['api', 'users', 'load', ''], ['api', 'posts', 'load', ''], ['api', 'client', 'Profile message', 'Small payloads and typed contracts on both sides.']] }
    ]
  }
},
{
  id: 'availability', folder: 'f-fundamentals', title: 'Availability, SLAs & redundancy', mins: 9, level: 'Intermediate', lab: 'avail',
  tags: 'availability sla slo sli nines redundancy failover mttr',
  summary: 'What “four nines” really allows, and how chains and replicas change the math.',
  hint: 'Edit the components and replica counts to see how a request path’s availability changes.',
  body: `
<h3>SLIs, SLOs and SLAs</h3>
<ul><li><b>SLI</b> (indicator): what you measure — e.g. the fraction of requests that succeed in under 300 ms.</li><li><b>SLO</b> (objective): the internal target — 99.9% over 30 days.</li><li><b>SLA</b> (agreement): the contractual promise, with penalties — usually looser than the SLO.</li></ul>
<p>The gap between 100% and the SLO is the <b>error budget</b>: room for deploys and experiments. Burn it too fast and you slow down releases.</p>
<h3>Series and parallel</h3>
<p>If a request needs every component in a chain, availabilities <b>multiply</b>: three 99.9% services in series give about 99.7%. Redundant replicas work in <b>parallel</b>: the component fails only if all copies fail, so two 99% replicas give 99.99% — assuming their failures are independent (different machines, racks, zones).</p>
<h3>Raising availability</h3>
<ul><li>Remove single points of failure: redundant load balancers, replicas, multiple availability zones.</li><li>Fail fast and fail over automatically with health checks.</li><li>Lower <b>MTTR</b> (mean time to recovery): good alerts, rollbacks, runbooks.</li><li>Degrade gracefully: serve cached or partial results when a dependency is down.</li></ul>`,
  cx: [['Availability', 'Downtime per year'], ['99%', '≈ 3.65 days'], ['99.9%', '≈ 8.8 hours'], ['99.99%', '≈ 53 minutes'], ['99.999%', '≈ 5.3 minutes']],
  keys: ['Series multiplies: every dependency lowers availability.', 'Parallel replicas multiply failure probabilities.', 'Independence matters — spread replicas across zones.', 'Error budgets turn reliability into a release policy.'],
  quiz: [
    { q: 'Two services in series, each 99.9% available. The path is about…', o: ['99.9%', '99.8%', '99.99%', '99.0%'], a: 1, why: '0.999 × 0.999 ≈ 0.998.' },
    { q: 'Two independent replicas, each 99% available, behind a balancer. The pair is about…', o: ['98%', '99%', '99.5%', '99.99%'], a: 3, why: 'Both must fail: 0.01 × 0.01 = 0.0001, so 99.99%.' }
  ]
},
{
  id: 'estimation', folder: 'f-fundamentals', title: 'Back-of-envelope estimation', mins: 8, level: 'Beginner', lab: 'estimate',
  tags: 'estimation qps storage bandwidth capacity planning powers of two',
  summary: 'Turn user numbers into requests per second, storage and bandwidth in two minutes.',
  hint: 'Change users and usage to see QPS, storage and bandwidth update.',
  body: `
<h3>Why estimate</h3>
<p>Rough numbers decide the architecture: 50 requests per second fits on one server; 500,000 needs sharding, caching and many machines. Estimates do not need to be precise — within a factor of 2–3 is enough to pick a design.</p>
<h3>The recipe</h3>
<ol><li><b>Traffic:</b> daily active users × actions per user ÷ 86,400 = average QPS. Multiply by a peak factor (2–5×).</li><li><b>Read/write ratio:</b> most consumer systems are read-heavy (10:1 to 100:1) → caching and replicas.</li><li><b>Storage:</b> writes per day × size × retention × replication factor.</li><li><b>Bandwidth:</b> QPS × response size.</li><li><b>Servers:</b> peak QPS ÷ what one server handles (often a few thousand simple requests per second).</li></ol>
<h3>Shortcuts</h3>
<ul><li>A day has about 100,000 seconds (86,400), so 1 million per day ≈ 12 per second.</li><li>2¹⁰ ≈ thousand, 2²⁰ ≈ million, 2³⁰ ≈ billion, 2⁴⁰ ≈ trillion.</li><li>Round aggressively and state assumptions out loud.</li></ul>`,
  cx: [['Quantity', 'Formula'], ['Average QPS', 'DAU × actions per day ÷ 86,400'], ['Peak QPS', 'Average × peak factor'], ['Storage', 'Writes/day × size × days × replicas'], ['Bandwidth', 'QPS × payload size']],
  keys: ['1 million per day ≈ 12 per second.', 'Separate reads from writes; ratios drive caching.', 'Include peak factor, retention and replication.', 'State assumptions; round numbers are fine.'],
  quiz: [
    { q: '10 million daily users each make 10 requests per day. Average QPS is about…', o: ['12', '120', '1,200', '12,000'], a: 2, why: '100 million ÷ 86,400 ≈ 1,157.' },
    { q: '1 million new 1 KB records per day for 3 years, 3 replicas. Storage is about…', o: ['3 GB', '1 TB', '3.3 TB', '100 TB'], a: 2, why: '1 GB/day × 1,095 days ≈ 1.1 TB, × 3 replicas ≈ 3.3 TB.' }
  ]
},

/* ───── Building Blocks ───── */
{
  id: 'cdn', folder: 'f-blocks', title: 'CDNs & edge caching', mins: 9, level: 'Beginner', lab: 'flow',
  tags: 'cdn edge pop cache control ttl purge anycast static assets',
  summary: 'Serve content from a server near the user instead of across an ocean.',
  hint: 'Compare a cache miss, a cache hit and a content update at the edge.',
  body: `
<h3>What a CDN does</h3>
<p>A content delivery network runs hundreds of <b>points of presence</b> (PoPs) around the world. Users are routed to a nearby PoP (by GeoDNS or anycast). On a <b>hit</b> the edge answers in a few milliseconds; on a <b>miss</b> it fetches from your <b>origin</b> once, stores the response, and serves later users from the copy.</p>
<h3>Controlling the cache</h3>
<ul><li><code>Cache-Control: max-age=86400</code> tells the edge (and browsers) how long a response stays fresh.</li><li><b>Versioned URLs</b> (<code>app.3f9c.js</code>) let you cache “forever” and change content by changing the name — no purge needed.</li><li><b>Purges</b> remove a URL from every PoP when content changes in place.</li><li>The <b>cache key</b> (URL, some headers, cookies) decides what counts as the same object; include too much and the hit rate collapses.</li></ul>
<h3>Beyond static files</h3>
<p>CDNs also terminate TLS close to users, absorb DDoS traffic, stream video segments, cache API responses for a few seconds, and run small functions at the edge. Push CDNs upload content ahead of time; pull CDNs (the common kind) fetch on first request.</p>`,
  cx: [['', 'Without CDN', 'With CDN hit'], ['Distance', 'To one origin region', 'To the nearest PoP'], ['Typical latency', '100–300 ms far away', '5–30 ms'], ['Origin load', 'Every request', 'Only misses']],
  keys: ['Edges near users cut latency and origin load.', 'Cache-Control and TTLs govern freshness.', 'Versioned file names beat purges.', 'Watch the cache key and the hit ratio.'],
  quiz: [
    { q: 'You deploy a new app.js but users still get the old one for hours. The cleanest fix is…', o: ['Lower the TTL to zero for everything', 'Ship it as a new, versioned file name', 'Turn off the CDN', 'Ask users to clear caches'], a: 1, why: 'A new URL is a new cache entry, so it is fetched immediately everywhere.' },
    { q: 'On a CDN cache miss, the edge…', o: ['Returns 404', 'Fetches from the origin, stores it, and serves it', 'Redirects the user to the origin', 'Asks another user'], a: 1, why: 'That is pull-through caching.' }
  ],
  flow: {
    nodes: { user: ['User', 'in Paris', 0, .5, 'client'], dns: ['GeoDNS', 'anycast routing', .4, 0], edge: ['Edge PoP', 'Paris', .4, .75], origin: ['Origin', 'us-east-1', 1, .75], store: ['Object store', 'assets bucket', 1, .1, 'store'] },
    scenarios: [
      { name: 'Cache miss', intro: 'First request for /logo.v7.png in Paris today.', steps: [['user', 'dns', 'cdn.example.com?', ''], ['dns', 'user', 'Paris PoP address', 'Routed to the closest healthy edge.'], ['user', 'edge', 'GET /logo.v7.png', ''], ['edge', 'origin', 'miss → fetch', 'One trip across the Atlantic.'], ['origin', 'store', 'read object', ''], ['origin', 'edge', '200, max-age=1 year', ''], ['edge', 'user', '200 (now cached)', 'The edge keeps a copy for everyone nearby.']] },
      { name: 'Cache hit', intro: 'Another user in Paris asks for the same file.', steps: [['user', 'edge', 'GET /logo.v7.png', ''], ['edge', 'edge', 'HIT', 'Served from the PoP’s memory or disk.'], ['edge', 'user', '200 in ~10 ms', 'The origin never sees this request.']] },
      { name: 'Updating content', intro: 'Marketing replaces the logo.', steps: [['origin', 'store', 'upload logo.v8.png', 'New content, new name.'], ['user', 'edge', 'GET /logo.v8.png', 'The HTML now references v8.'], ['edge', 'origin', 'miss → fetch v8', ''], ['origin', 'edge', '200', ''], ['edge', 'user', '200', 'v7 simply ages out — no purge needed.']] }
    ]
  }
},
{
  id: 'api-gateway', folder: 'f-blocks', title: 'Reverse proxies & API gateways', mins: 8, level: 'Beginner', lab: 'flow',
  tags: 'reverse proxy api gateway nginx envoy tls termination routing auth',
  summary: 'One front door that terminates TLS, authenticates, rate-limits and routes to services.',
  hint: 'Follow an authorised request, then a rate-limited one, through the gateway.',
  body: `
<h3>Forward vs reverse proxy</h3>
<p>A <b>forward proxy</b> sits in front of clients (a corporate web filter). A <b>reverse proxy</b> sits in front of servers: clients talk to it, and it forwards to the right backend. Nginx, HAProxy and Envoy are common reverse proxies; load balancers are a special case.</p>
<h3>What an API gateway adds</h3>
<ul><li><b>Routing</b> by path, host or header: <code>/orders</code> → orders service.</li><li><b>TLS termination</b> and HTTP/2 to clients.</li><li><b>Authentication</b>: validate tokens or API keys once at the edge.</li><li><b>Rate limiting</b>, request size limits, IP allow/deny lists.</li><li><b>Cross-cutting concerns</b>: request IDs, logging, metrics, CORS, response compression and caching.</li><li><b>Aggregation</b> (backend-for-frontend): combine several service calls into one response for a client.</li></ul>
<h3>Cautions</h3>
<p>The gateway is on every request path, so it must be highly available and fast — run several instances. Keep business logic out of it, or it becomes a bottleneck every team must change.</p>`,
  cx: [['Concern', 'Where it lives'], ['TLS, rate limits, auth check', 'Gateway'], ['Business rules', 'Services'], ['Service-to-service retries, mTLS', 'Service mesh sidecars']],
  keys: ['Reverse proxies front servers; forward proxies front clients.', 'Gateways handle routing, TLS, auth and rate limits once.', 'Run gateways redundantly — they see every request.', 'Keep business logic in services.'],
  quiz: [
    { q: 'Which is a typical API-gateway responsibility?', o: ['Computing order totals', 'Validating access tokens before routing', 'Storing user records', 'Rendering HTML templates'], a: 1, why: 'Auth checks are cross-cutting; business logic belongs in services.' },
    { q: 'A reverse proxy sits in front of…', o: ['Clients', 'Servers', 'DNS', 'Databases only'], a: 1, why: 'Clients connect to it as if it were the server.' }
  ],
  flow: {
    nodes: { client: ['Client', 'mobile app', 0, .5, 'client'], gw: ['API gateway', 'TLS · auth · limits', .38, .5], auth: ['Auth service', 'token check', .72, 0], orders: ['Orders', 'service', 1, .55], users: ['Users', 'service', .72, 1] },
    scenarios: [
      { name: 'Authorised request', steps: [['client', 'gw', 'GET /orders + Bearer token', 'Over HTTPS to the single public entry point.'], ['gw', 'gw', 'TLS off, rate limit OK', 'Terminate TLS, check this API key’s quota, add a request ID.'], ['gw', 'auth', 'validate token', 'Or verify a JWT signature locally — no network call.'], ['auth', 'gw', 'user 42, scope orders:read', ''], ['gw', 'orders', 'GET /orders?user=42', 'Routed by path prefix; internal traffic can stay plain HTTP or mTLS.'], ['orders', 'gw', '200 orders', ''], ['gw', 'client', '200 (compressed)', '']] },
      { name: 'Rate limited', steps: [['client', 'gw', 'GET /orders (101st this minute)', ''], ['gw', 'gw', 'quota exceeded', ''], ['gw', 'client', '429 + Retry-After: 12', 'Rejected at the edge; services never see the request.']] }
    ]
  }
},
{
  id: 'realtime', folder: 'f-blocks', title: 'Real-time: polling, SSE & WebSockets', mins: 9, level: 'Intermediate', lab: 'realtime',
  tags: 'websocket sse server sent events long polling push real time',
  summary: 'Four ways to get fresh data to a client, from wasteful to instant.',
  hint: 'Change the poll interval and event rate and compare requests and delivery delay.',
  body: `
<h3>Short polling</h3>
<p>The client asks “anything new?” every N seconds. Trivial to build and cache-friendly, but most responses are empty and updates arrive up to N seconds late.</p>
<h3>Long polling</h3>
<p>The client asks, and the server <em>holds</em> the request open until there is news (or a timeout), then the client immediately asks again. Near-instant delivery over plain HTTP, at the cost of many held connections.</p>
<h3>Server-Sent Events (SSE)</h3>
<p>One long-lived HTTP response streams events from server to client, with automatic reconnection and resume via <code>Last-Event-ID</code>. One direction only — ideal for notifications, live scores and progress bars.</p>
<h3>WebSockets</h3>
<p>An HTTP request is <b>upgraded</b> into a persistent, full-duplex connection. Both sides send messages at any time with tiny framing overhead — chat, multiplayer games, collaborative editors, trading screens.</p>
<h3>Scaling persistent connections</h3>
<p>Each open connection lives on one server. You need servers tuned for many idle sockets, load balancers that support long-lived connections, a registry or pub/sub channel (e.g. Redis) so any server can deliver a message to the server holding the user's socket, and heartbeats to detect dead connections.</p>`,
  cx: [['Technique', 'Direction', 'Latency', 'Cost'], ['Short polling', 'Client pulls', 'Up to the interval', 'Many empty requests'], ['Long polling', 'Client pulls', 'Near instant', 'Held requests, reconnects'], ['SSE', 'Server → client', 'Instant', 'One connection'], ['WebSocket', 'Both ways', 'Instant', 'One connection, stateful servers']],
  keys: ['Polling is simple but wasteful and delayed.', 'Long polling holds the request until there is data.', 'SSE streams one way over HTTP; WebSockets are full duplex.', 'Persistent connections need a way to find the right server.'],
  quiz: [
    { q: 'A live sports score page only pushes updates to viewers. The simplest good fit is…', o: ['Short polling every 100 ms', 'Server-Sent Events', 'A WebSocket per player', 'Email'], a: 1, why: 'One-directional streaming over plain HTTP with reconnection built in.' },
    { q: 'With WebSockets across 50 servers, how does a message reach a user connected to server 37?', o: ['Broadcast to every client', 'Look up the user’s server in a registry or publish on a channel server 37 subscribes to', 'The client polls', 'DNS'], a: 1, why: 'Connections are sticky to one server, so routing needs shared state or pub/sub.' }
  ]
},
{
  id: 'unique-ids', folder: 'f-blocks', title: 'Unique ID generation', mins: 8, level: 'Intermediate', lab: 'snowflake',
  tags: 'id generation snowflake uuid ulid auto increment distributed',
  summary: 'Generate billions of unique, roughly time-sorted IDs across many machines without coordination.',
  hint: 'Generate IDs and decode their timestamp, machine and sequence bits.',
  body: `
<h3>Options</h3>
<ul><li><b>Database auto-increment:</b> simple and compact, but one database becomes a bottleneck and single point of failure; sharded databases need offset tricks.</li><li><b>UUID v4:</b> 128 random bits, generated anywhere with practically no collisions. But it is large and random, which scatters inserts across a B-tree index and hurts write performance.</li><li><b>UUID v7 / ULID:</b> a timestamp prefix plus randomness — globally unique and sortable by time.</li><li><b>Snowflake:</b> 64 bits = 41-bit millisecond timestamp + 10-bit machine ID + 12-bit sequence. Fits in a <code>BIGINT</code>, sorts by time, needs no coordination beyond assigning machine IDs.</li><li><b>Ticket / range server:</b> a central service hands out blocks of IDs (1,000 at a time) that each server uses locally.</li></ul>
<h3>Snowflake details</h3>
<p>41 bits of milliseconds last about 69 years from a custom epoch. Each machine can mint 4,096 IDs per millisecond; if the sequence overflows, it waits for the next millisecond. Clocks moving backwards (NTP adjustments) must be handled — usually by refusing to issue IDs until time catches up.</p>`,
  cx: [['Scheme', 'Size', 'Sortable', 'Coordination'], ['Auto-increment', '64 bits', 'Yes', 'Central database'], ['UUID v4', '128 bits', 'No', 'None'], ['UUID v7 / ULID', '128 bits', 'Yes', 'None'], ['Snowflake', '64 bits', 'Roughly', 'Machine IDs only']],
  keys: ['Random UUIDs are easy but bloat and scatter indexes.', 'Time-prefixed IDs sort and index well.', 'Snowflake: timestamp | machine | sequence in 64 bits.', 'Handle clock drift explicitly.'],
  quiz: [
    { q: 'How many IDs can one Snowflake machine generate per millisecond?', o: ['1,024', '4,096', '65,536', 'Unlimited'], a: 1, why: 'The sequence field has 12 bits: 2¹² = 4,096.' },
    { q: 'Why can random UUID v4 primary keys slow down inserts?', o: ['They are not unique', 'Random values land all over the B-tree, causing page splits and cache misses', 'They cannot be indexed', 'They are strings'], a: 1, why: 'Time-ordered keys append near the end of the index instead.' }
  ]
},

/* ───── Data & Storage ───── */
{
  id: 'replication', folder: 'f-data', title: 'Replication & failover', mins: 11, level: 'Intermediate', lab: 'flow',
  tags: 'replication leader follower primary replica sync async lag failover split brain quorum',
  summary: 'Keep copies of data on several machines for reads, durability and survival — and live with the lag.',
  hint: 'Compare asynchronous and synchronous replication, then fail the primary.',
  body: `
<h3>Leader–follower</h3>
<p>One <b>primary</b> (leader) accepts writes and streams its change log to <b>replicas</b> (followers), which serve reads. This scales reads, keeps hot standbys for failover, and puts copies in other zones or regions.</p>
<h3>Synchronous vs asynchronous</h3>
<ul><li><b>Asynchronous:</b> the primary confirms the write immediately. Fast, but a crash before the log ships loses recent writes, and replicas lag behind.</li><li><b>Synchronous / semi-synchronous:</b> wait for at least one replica to acknowledge. No acknowledged write is lost, but every write waits for the network.</li></ul>
<h3>Living with replication lag</h3>
<ul><li><b>Read-your-writes:</b> after a user changes something, read their data from the primary for a short time.</li><li><b>Monotonic reads:</b> pin a user to one replica so time never appears to go backwards.</li></ul>
<h3>Failover and split brain</h3>
<p>When the primary dies, the most up-to-date replica is promoted, and clients are pointed at it. The danger is <b>split brain</b>: the old primary comes back thinking it is still in charge, and two nodes accept writes. Consensus systems and fencing tokens prevent it.</p>
<h3>Other topologies</h3>
<p><b>Multi-leader</b> (writes in several regions, conflicts to resolve) and <b>leaderless</b> quorum systems like Cassandra and Dynamo, where a write goes to W of N replicas and a read asks R of them; R + W > N guarantees overlap with the latest write.</p>`,
  cx: [['Mode', 'Write latency', 'Data loss on primary crash'], ['Asynchronous', 'Lowest', 'Recent writes possible'], ['Semi-synchronous', '+1 round trip to a replica', 'None for acknowledged writes'], ['Leaderless quorum', 'Wait for W replicas', 'None if R + W > N']],
  keys: ['Replicas scale reads and provide failover.', 'Async is fast but can lose writes and lags.', 'Design for read-your-writes where users notice.', 'Prevent split brain during failover.'],
  quiz: [
    { q: 'A user updates their profile and immediately sees the old version. Most likely cause?', o: ['Cache eviction', 'The read hit an asynchronously replicating, lagging replica', 'DNS', 'A deadlock'], a: 1, why: 'Fix it by reading the user’s own data from the primary for a while.' },
    { q: 'In a leaderless store with N = 3, which settings guarantee reads see the latest write?', o: ['W = 1, R = 1', 'W = 2, R = 2', 'W = 1, R = 2', 'W = 3, R = 0'], a: 1, why: 'R + W = 4 > 3, so every read set overlaps every write set.' }
  ],
  flow: {
    nodes: { app: ['App server', '', 0, .5, 'client'], primary: ['Primary', 'accepts writes', .45, .1, 'store'], r1: ['Replica 1', 'zone B', 1, .1, 'store'], r2: ['Replica 2', 'zone C', .75, 1, 'store'] },
    scenarios: [
      { name: 'Asynchronous', steps: [['app', 'primary', 'UPDATE balance = 50', ''], ['primary', 'app', 'OK', 'Acknowledged before any replica has it.'], ['primary', 'r1', 'change log', 'Replica 1 is up to date a few ms later.'], ['app', 'r2', 'SELECT balance', 'A read is routed to replica 2…'], ['r2', 'app', 'balance = 80 (stale)', '…which has not received the change yet: replication lag.'], ['primary', 'r2', 'change log (late)', 'Now replica 2 catches up.']] },
      { name: 'Semi-synchronous', steps: [['app', 'primary', 'UPDATE balance = 50', ''], ['primary', 'r1', 'change log', ''], ['r1', 'primary', 'ack', 'At least one replica has the write.'], ['primary', 'app', 'OK', 'Slower, but an acknowledged write survives a primary crash.'], ['primary', 'r2', 'change log', 'The remaining replicas stay asynchronous.']] },
      { name: 'Failover', steps: [['primary', 'primary', 'crash', 'Health checks start failing.'], ['r1', 'r1', 'promoted to primary', 'The most up-to-date replica is chosen, usually via consensus.'], ['app', 'r1', 'writes go here now', 'Clients are re-pointed via DNS, a proxy or service discovery.'], ['r1', 'r2', 'change log', 'Replica 2 follows the new primary.'], ['primary', 'primary', 'returns → demoted', 'The old primary must rejoin as a follower — fenced off so it cannot accept writes (no split brain).']] }
    ]
  }
},
{
  id: 'consensus', folder: 'f-data', title: 'Consensus & leader election (Raft)', mins: 12, level: 'Advanced', lab: 'flow',
  tags: 'consensus raft paxos leader election quorum majority term log etcd zookeeper',
  summary: 'How a cluster agrees on one leader and one log even when machines crash.',
  hint: 'Watch a write commit on a majority, then crash the leader and see an election.',
  body: `
<h3>Why consensus</h3>
<p>Some decisions must be agreed by a cluster even when nodes fail: who is the leader, which configuration is current, whether a lock is held, the order of log entries. Algorithms like <b>Raft</b> and <b>Paxos</b> provide this; systems like etcd, ZooKeeper and Consul expose it as a service.</p>
<h3>Raft in brief</h3>
<ul><li>Nodes are followers, candidates or the leader. Time is divided into numbered <b>terms</b>.</li><li>The leader appends client commands to its log and replicates them with <code>AppendEntries</code>. An entry is <b>committed</b> once a <b>majority</b> stores it; then it is applied and the client gets success.</li><li>Followers expect regular heartbeats. If one times out (randomised timeouts avoid ties), it becomes a candidate, increments the term and asks for votes. A node votes once per term, only for a candidate whose log is at least as up to date as its own. A majority of votes wins.</li></ul>
<h3>Majorities are the trick</h3>
<p>Any two majorities overlap, so a new leader always contains every committed entry, and two leaders can never both commit in the same term. A 5-node cluster tolerates 2 failures; 3 nodes tolerate 1. Even sizes add cost without adding tolerance.</p>
<h3>Costs</h3>
<p>Every write needs a majority round trip, and a cluster that loses its majority stops accepting writes (it chooses consistency over availability — CP). Keep consensus clusters small and use them for metadata, not bulk data.</p>`,
  cx: [['Cluster size', 'Majority', 'Failures tolerated'], ['3', '2', '1'], ['4', '3', '1'], ['5', '3', '2'], ['7', '4', '3']],
  keys: ['A majority must store an entry before it is committed.', 'Majorities overlap, so committed data survives elections.', 'Randomised timeouts trigger elections; one vote per term.', '2f + 1 nodes tolerate f failures.'],
  quiz: [
    { q: 'How many node failures can a 5-node Raft cluster survive and still accept writes?', o: ['1', '2', '3', '4'], a: 1, why: '3 of 5 is still a majority.' },
    { q: 'Why does a 4-node cluster add little over a 3-node one?', o: ['It is slower', 'It still tolerates only 1 failure, because the majority rises to 3', 'Raft forbids even sizes', 'It doubles storage'], a: 1, why: 'Fault tolerance is ⌊(n − 1) / 2⌋.' }
  ],
  flow: {
    nodes: { client: ['Client', '', 0, .5, 'client'], n1: ['Node 1', 'leader, term 1', .36, .5], n2: ['Node 2', 'follower', .66, 0], n3: ['Node 3', 'follower', 1, .28], n4: ['Node 4', 'follower', 1, .78], n5: ['Node 5', 'follower', .66, 1] },
    scenarios: [
      { name: 'Committing a write', steps: [['client', 'n1', 'SET x = 5', 'Only the leader accepts writes.'], ['n1', 'n1', 'append to log (index 8)', 'Not committed yet.'], ['n1', 'n2', 'AppendEntries #8', 'Sent to all followers in parallel.'], ['n1', 'n3', 'AppendEntries #8', ''], ['n2', 'n1', 'stored', ''], ['n3', 'n1', 'stored', 'Leader + 2 followers = 3 of 5: a majority.'], ['n1', 'n1', 'commit #8', 'Applied to the state machine. Nodes 4 and 5 catch up later.'], ['n1', 'client', 'OK', '']] },
      { name: 'Leader crash & election', steps: [['n1', 'n1', 'crash', 'Heartbeats stop.'], ['n3', 'n3', 'timeout → candidate, term 2', 'Its randomised election timer fired first. It votes for itself.'], ['n3', 'n2', 'RequestVote (term 2)', ''], ['n3', 'n4', 'RequestVote (term 2)', ''], ['n2', 'n3', 'vote granted', 'Node 3’s log is at least as up to date as node 2’s.'], ['n4', 'n3', 'vote granted', '3 votes including its own: a majority.'], ['n3', 'n3', 'leader for term 2', 'It has entry #8, because #8 was on a majority.'], ['n3', 'n5', 'heartbeat', 'Followers learn the new leader; clients retry against node 3.']] }
    ]
  }
},
{
  id: 'storage-types', folder: 'f-data', title: 'Storage: block, file & object', mins: 9, level: 'Beginner', lab: 'flow',
  tags: 'object storage s3 blob block storage file storage presigned url lsm',
  summary: 'Where bytes actually live, and why large files go to object storage instead of your database.',
  hint: 'Follow a direct upload with a pre-signed URL, then a download through the CDN.',
  body: `
<h3>Three kinds of storage</h3>
<ul><li><b>Block storage</b> (EBS, local SSDs): raw disks attached to one machine. Low latency; what databases run on.</li><li><b>File storage</b> (NFS, EFS): a shared file system with directories, mounted by many machines.</li><li><b>Object storage</b> (Amazon S3, Google Cloud Storage, Azure Blob): flat buckets of immutable objects addressed by key, accessed over HTTP. Virtually unlimited, very durable (copies across zones), cheap per GB, higher latency per request.</li></ul>
<h3>Large files: keep them out of the database</h3>
<p>Store images, video, backups and logs as objects; keep only metadata (owner, key, size, status) in the database. Let clients upload and download directly using short-lived <b>pre-signed URLs</b> so gigabytes never pass through your app servers, and put a CDN in front for reads.</p>
<h3>Storage engines in one paragraph</h3>
<p>Databases organise data on disk either as <b>B-trees</b> (update pages in place; fast reads — PostgreSQL, MySQL) or as <b>LSM trees</b> (append to a log and memtable, flush sorted files and merge them in the background; very fast writes — Cassandra, RocksDB). Storage tiers (hot, warm, cold, archive) trade access speed for cost.</p>`,
  cx: [['Type', 'Access', 'Best for'], ['Block', 'Raw disk, one host', 'Databases, VMs'], ['File', 'Shared file system', 'Legacy apps, shared content'], ['Object', 'HTTP by key', 'Media, backups, data lakes']],
  keys: ['Object storage: cheap, durable, HTTP access by key.', 'Keep blobs out of the database; store metadata only.', 'Pre-signed URLs let clients upload directly.', 'B-trees favour reads; LSM trees favour writes.'],
  quiz: [
    { q: 'Why upload user videos with a pre-signed URL instead of through your API servers?', o: ['It is required by HTTP', 'The large bytes go straight to object storage, keeping app servers free', 'It compresses the video', 'It avoids authentication'], a: 1, why: 'The app only signs a short-lived permission; storage handles the transfer.' },
    { q: 'Which storage engine design favours very high write throughput?', o: ['B-tree', 'LSM tree', 'Hash index on disk', 'Linked list'], a: 1, why: 'LSM trees turn random writes into sequential appends.' }
  ],
  flow: {
    nodes: { client: ['Client', 'browser', 0, .5, 'client'], app: ['App server', 'signs URLs', .42, .05], meta: ['Metadata DB', 'photo rows', 1, .05, 'store'], obj: ['Object storage', 'photos bucket', .72, .95, 'store'], cdn: ['CDN', '', .3, .95] },
    scenarios: [
      { name: 'Direct upload', steps: [['client', 'app', 'want to upload photo.jpg', 'Small JSON request.'], ['app', 'meta', 'insert row (pending)', ''], ['app', 'client', 'pre-signed PUT URL (15 min)', 'Grants permission for exactly one object key.'], ['client', 'obj', 'PUT 8 MB photo', 'The bytes skip your servers entirely.'], ['obj', 'app', 'upload-complete event', 'Via a notification or queue.'], ['app', 'meta', 'mark ready, size, key', 'Thumbnails could now be generated by a worker.']] },
      { name: 'Download via CDN', steps: [['client', 'cdn', 'GET photo.jpg', ''], ['cdn', 'obj', 'miss → fetch', ''], ['obj', 'cdn', 'bytes', ''], ['cdn', 'client', 'bytes (cached at edge)', 'Later viewers are served by the CDN.']] }
    ]
  }
},
{
  id: 'search', folder: 'f-data', title: 'Search & inverted indexes', mins: 9, level: 'Intermediate', lab: 'search',
  tags: 'search inverted index elasticsearch tokenization stemming tf-idf bm25 full text',
  summary: 'How search engines find documents by word without reading any of them.',
  hint: 'Type a query and switch between AND and OR to see posting lists combine.',
  body: `
<h3>Why LIKE '%word%' fails</h3>
<p>A SQL <code>LIKE '%cache%'</code> scans every row. Full-text search engines (Elasticsearch, OpenSearch, Solr, Lucene, Postgres full-text) instead build an <b>inverted index</b>: for every term, the list of documents that contain it — a <b>posting list</b>.</p>
<h3>Indexing pipeline</h3>
<ol><li><b>Tokenise:</b> split text into words.</li><li><b>Normalise:</b> lowercase, strip accents, remove stop words (the, a, of).</li><li><b>Stem or lemmatise:</b> “servers” → “server”, “running” → “run”.</li><li>Add the document ID (and positions, for phrase queries) to each term's posting list.</li></ol>
<h3>Querying and ranking</h3>
<p>Run the query through the same pipeline, fetch each term's posting list, then <b>intersect</b> (AND) or <b>union</b> (OR) them. Results are ranked by relevance — classically TF-IDF or BM25, which reward terms that appear often in a document but rarely across the collection — often blended with signals like freshness or popularity.</p>
<h3>At scale</h3>
<p>Indexes are split into shards (by document) and replicated; a query fans out to every shard and merges the top results. Writes are usually indexed asynchronously, so search is eventually consistent with the primary database, which remains the source of truth.</p>`,
  cx: [['Step', 'Example'], ['Tokenise', '“Caching cuts reads” → caching, cuts, reads'], ['Normalise + stem', 'caching → cach(e), reads → read'], ['Posting list', 'cache → [1, 2]'], ['AND query', 'Intersect posting lists']],
  keys: ['An inverted index maps term → documents.', 'Index and query text with the same pipeline.', 'AND = intersect, OR = union posting lists.', 'Rank with BM25-style relevance; shard and replicate the index.'],
  quiz: [
    { q: 'An inverted index maps…', o: ['Documents to their words', 'Terms to the documents containing them', 'Users to queries', 'IDs to rows'], a: 1, why: 'That is what makes lookups by word fast.' },
    { q: 'Why must the query go through the same tokenising and stemming as the documents?', o: ['To save memory', 'So “Servers” in a query matches “server” in the index', 'To encrypt it', 'To rank it'], a: 1, why: 'Terms must be normalised identically to match.' }
  ]
},
{
  id: 'bloom-filters', folder: 'f-data', title: 'Bloom filters', mins: 8, level: 'Intermediate', lab: 'bloom',
  tags: 'bloom filter probabilistic false positive hash bitset membership',
  summary: 'A tiny bit array that says “definitely not” or “probably yes” — and saves expensive lookups.',
  hint: 'Add words, check others, and run the false-positive test with different numbers of hashes.',
  body: `
<h3>How it works</h3>
<p>A Bloom filter is an array of m bits, all 0, plus k hash functions. To <b>add</b> an item, hash it k times and set those k bits to 1. To <b>check</b> an item, look at its k bits: if any is 0, the item was <b>definitely never added</b>; if all are 1, it was <b>probably</b> added — other items may have set those bits.</p>
<h3>Properties</h3>
<ul><li>No false negatives; a tunable false-positive rate ≈ (1 − e^(−kn/m))^k.</li><li>Tiny: about 10 bits per item gives roughly a 1% false-positive rate, no matter how large the items are.</li><li>You cannot delete (counting Bloom filters can) or list the items.</li></ul>
<h3>Where they save work</h3>
<ul><li>Databases like Cassandra and RocksDB keep one per on-disk file to skip files that cannot contain a key.</li><li>Web crawlers check “have I seen this URL?”.</li><li>CDNs avoid caching one-hit wonders; browsers once checked malicious URLs locally first.</li><li>Recommendation systems filter out items a user has already seen.</li></ul>`,
  cx: [['Bits per item', 'Best k', 'False positives'], ['5', '3', '≈ 9%'], ['10', '7', '≈ 0.8%'], ['15', '10', '≈ 0.07%']],
  keys: ['“No” is certain; “yes” is probable.', 'False positives rise as the filter fills.', '~10 bits per item ≈ 1% false positives.', 'Use it to skip expensive lookups.'],
  quiz: [
    { q: 'A Bloom filter says an item is not present. That answer is…', o: ['Possibly wrong', 'Always correct', 'Correct only if k = 1', 'Meaningless'], a: 1, why: 'If any of its bits is 0, it was never added. Bloom filters have no false negatives.' },
    { q: 'What happens to the false-positive rate as you add more items to the same filter?', o: ['It falls', 'It stays the same', 'It rises', 'It becomes zero'], a: 2, why: 'More bits are 1, so random items more often find all their bits set.' }
  ]
},

/* ───── Architecture Patterns ───── */
{
  id: 'microservices', folder: 'f-arch', title: 'Monoliths & microservices', mins: 11, level: 'Intermediate', lab: 'flow',
  tags: 'microservices monolith circuit breaker timeout service discovery bulkhead',
  summary: 'When to split a system into services — and the failure modes you inherit when you do.',
  hint: 'Follow a checkout through several services, then make the payment service slow.',
  body: `
<h3>Monolith first</h3>
<p>A monolith is one deployable application. It is simple to develop, test and debug, and calls between modules are fast function calls. Most products should start here, kept modular inside.</p>
<h3>Why teams split</h3>
<p>Microservices are small services owning one business capability and its data, deployed independently. Benefits: teams ship without coordinating releases, services scale separately, and failures can be isolated. Costs: network calls instead of function calls, distributed data and transactions, more infrastructure (service discovery, tracing, CI/CD per service) and harder debugging.</p>
<h3>Surviving the network</h3>
<ul><li><b>Timeouts</b> on every call — a call without one can hang forever.</li><li><b>Retries</b> with backoff and jitter, only for idempotent operations.</li><li><b>Circuit breakers:</b> after repeated failures, stop calling the dependency for a while and fail fast or use a fallback.</li><li><b>Bulkheads:</b> separate thread or connection pools so one slow dependency cannot exhaust everything.</li><li><b>Database per service:</b> no shared tables; share data through APIs and events.</li></ul>
<p>Split along business boundaries, not technical layers; a “distributed monolith” — services that must deploy together — has the costs of both and the benefits of neither.</p>`,
  cx: [['', 'Monolith', 'Microservices'], ['Deploys', 'All at once', 'Independent'], ['Calls', 'In-process', 'Network'], ['Data', 'One database', 'One per service'], ['Ops overhead', 'Low', 'High']],
  keys: ['Start with a modular monolith.', 'Split by business capability with its own data.', 'Timeouts, retries, circuit breakers, bulkheads.', 'Avoid the distributed monolith.'],
  quiz: [
    { q: 'What does a circuit breaker do?', o: ['Encrypts traffic', 'Stops calling a failing dependency for a while and fails fast', 'Balances load', 'Restarts servers'], a: 1, why: 'It prevents piling more load onto something already failing.' },
    { q: 'Which is a sign of a distributed monolith?', o: ['Each service has its own database', 'Services must be deployed together to work', 'Services communicate through events', 'Teams own services end to end'], a: 1, why: 'Tight coupling across the network keeps all the costs with none of the independence.' }
  ],
  flow: {
    nodes: { client: ['Client', '', 0, .5, 'client'], gw: ['Gateway', '', .27, .5], orders: ['Orders', 'service + DB', .58, .5], inv: ['Inventory', 'service + DB', 1, .05], pay: ['Payments', 'service + DB', 1, .95] },
    scenarios: [
      { name: 'Happy path', steps: [['client', 'gw', 'POST /checkout', ''], ['gw', 'orders', 'create order', ''], ['orders', 'inv', 'reserve 2 items', 'Each service owns its own data.'], ['inv', 'orders', 'reserved', ''], ['orders', 'pay', 'charge $40 (idempotency key)', ''], ['pay', 'orders', 'charged', ''], ['orders', 'gw', '201 order confirmed', ''], ['gw', 'client', '201', 'Five network hops where a monolith had function calls.']] },
      { name: 'Slow dependency', steps: [['client', 'gw', 'POST /checkout', ''], ['gw', 'orders', 'create order', ''], ['orders', 'pay', 'charge $40', ''], ['pay', 'pay', 'stuck (5 s GC pause)', ''], ['orders', 'orders', 'timeout after 800 ms', 'Without a timeout, every request thread would pile up here.'], ['orders', 'pay', 'retry once, same idempotency key', 'Safe because the key prevents a double charge.'], ['orders', 'orders', 'circuit breaker opens', 'Too many failures: stop calling payments for 30 s.'], ['orders', 'gw', '202 order pending payment', 'Graceful degradation: accept the order, charge later from a queue.']] }
    ]
  }
},
{
  id: 'event-driven', folder: 'f-arch', title: 'Event-driven architecture & pub/sub', mins: 11, level: 'Intermediate', lab: 'flow',
  tags: 'event driven pub sub kafka partition offset consumer group event sourcing cqrs outbox',
  summary: 'Publish facts about what happened and let any number of services react on their own time.',
  hint: 'Publish an order event to a topic and watch independent consumers react, including one that was down.',
  body: `
<h3>Events instead of calls</h3>
<p>Instead of the orders service calling email, analytics and inventory directly, it publishes an <b>event</b> — “OrderPlaced” — to a topic. Each interested service subscribes and reacts. The publisher does not know or wait for its consumers, so new consumers can be added without touching it.</p>
<h3>Kafka-style logs</h3>
<ul><li>A <b>topic</b> is split into <b>partitions</b>; each is an append-only, ordered log stored durably for days or forever.</li><li>Messages with the same key (order ID) go to the same partition, so their order is preserved.</li><li>Consumers track their <b>offset</b> per partition; a consumer that was down resumes where it left off, and new consumers can replay history.</li><li>A <b>consumer group</b> splits partitions among its members for parallelism.</li></ul>
<h3>Patterns</h3>
<ul><li><b>Transactional outbox:</b> write the event to an outbox table in the same database transaction as the state change, then publish it — no lost or phantom events.</li><li><b>Event sourcing:</b> store the events themselves as the source of truth and derive current state from them.</li><li><b>CQRS:</b> separate the write model from read models that are built from events.</li></ul>
<h3>Trade-offs</h3>
<p>Loose coupling and resilience, at the price of eventual consistency, harder end-to-end debugging (use correlation IDs) and the need for idempotent consumers.</p>`,
  cx: [['Concept', 'Meaning'], ['Topic', 'Named stream of events'], ['Partition', 'Ordered, append-only log shard'], ['Offset', 'Consumer’s position in a partition'], ['Consumer group', 'Consumers sharing the partitions of a topic']],
  keys: ['Publish facts; consumers react independently.', 'Partitions give ordering per key and parallelism.', 'Offsets let consumers resume and replay.', 'Use an outbox for reliable publishing.'],
  quiz: [
    { q: 'How does Kafka keep all events for one order in sequence?', o: ['Global ordering of all messages', 'Same key → same partition, which is ordered', 'Timestamps only', 'A single consumer for the whole topic'], a: 1, why: 'Ordering is guaranteed within a partition.' },
    { q: 'What problem does the transactional outbox solve?', o: ['Slow consumers', 'Updating the database and publishing the event atomically', 'Message size limits', 'Encryption'], a: 1, why: 'Both writes land in one database transaction; a relay publishes afterwards.' }
  ],
  flow: {
    nodes: { orders: ['Orders service', 'publisher', 0, .5], topic: ['Topic: orders', '6 partitions', .42, .5, 'store'], email: ['Email', 'consumer group', 1, 0], analytics: ['Analytics', 'consumer group', 1, .5], inventory: ['Inventory', 'consumer group', 1, 1] },
    scenarios: [
      { name: 'Publish & fan out', steps: [['orders', 'orders', 'commit order + outbox row', 'One local transaction.'], ['orders', 'topic', 'OrderPlaced {id: 9}', 'Key = order id → partition 3.'], ['topic', 'topic', 'append at offset 1042', 'Stored durably and replicated.'], ['topic', 'email', 'OrderPlaced', 'Sends the receipt.'], ['topic', 'analytics', 'OrderPlaced', 'Updates dashboards.'], ['inventory', 'inventory', 'down for deploy', 'Nothing breaks: the publisher never waited.'], ['topic', 'inventory', 'resume from offset 1040', 'Back up, it reads everything it missed.']] }
    ]
  }
},
{
  id: 'distributed-transactions', folder: 'f-arch', title: 'Distributed transactions: 2PC & sagas', mins: 12, level: 'Advanced', lab: 'flow',
  tags: 'distributed transaction two phase commit 2pc saga compensation orchestration choreography',
  summary: 'Keeping several services consistent when there is no single database transaction to rely on.',
  hint: 'Compare two-phase commit with a saga that compensates when a step fails.',
  body: `
<h3>The problem</h3>
<p>Placing an order touches orders, payments and inventory — three services, three databases. Either all should happen or none, but there is no single ACID transaction across them.</p>
<h3>Two-phase commit (2PC)</h3>
<ol><li><b>Prepare:</b> a coordinator asks every participant to get ready and lock what it needs. Each votes yes or no.</li><li><b>Commit:</b> if all voted yes, the coordinator tells everyone to commit; otherwise to abort.</li></ol>
<p>It gives atomicity, but participants hold locks while waiting, every step needs the slowest participant, and if the coordinator dies after prepare, participants can be blocked. It is used inside databases and some XA systems, rarely across microservices.</p>
<h3>Sagas</h3>
<p>A saga is a sequence of local transactions, each committed immediately. If a later step fails, earlier steps are undone by <b>compensating actions</b> (refund the payment, release the stock). Sagas give eventual consistency without long-held locks.</p>
<ul><li><b>Orchestration:</b> a central orchestrator tells each service what to do next — easy to follow.</li><li><b>Choreography:</b> services react to each other's events — fewer moving parts, harder to see the whole flow.</li></ul>
<p>Design compensations up front, make every step idempotent, and accept that intermediate states (“payment taken, order pending”) are visible for a while.</p>`,
  cx: [['', '2PC', 'Saga'], ['Consistency', 'Atomic', 'Eventual'], ['Locks', 'Held across phases', 'Only local, short'], ['Failure handling', 'Abort', 'Compensating actions'], ['Fits', 'Single DB cluster, XA', 'Microservices']],
  keys: ['2PC: prepare then commit; blocking and lock-heavy.', 'Sagas: local commits plus compensations.', 'Orchestration vs choreography.', 'Every step and compensation must be idempotent.'],
  quiz: [
    { q: 'In a saga, inventory fails after payment succeeded. What happens?', o: ['The whole system rolls back automatically', 'A compensating action refunds the payment', 'The payment is left as is', 'The coordinator retries forever'], a: 1, why: 'Completed steps are undone by explicit compensations.' },
    { q: 'A key weakness of 2PC is…', o: ['It cannot abort', 'Participants may block holding locks if the coordinator fails', 'It is eventually consistent', 'It needs Kafka'], a: 1, why: 'Prepared participants cannot decide alone whether to commit.' }
  ],
  flow: {
    nodes: { coord: ['Orchestrator', 'or coordinator', 0, .5], orders: ['Orders', 'DB', .62, 0, 'store'], pay: ['Payments', 'DB', 1, .5, 'store'], inv: ['Inventory', 'DB', .62, 1, 'store'] },
    scenarios: [
      { name: 'Two-phase commit', steps: [['coord', 'orders', 'PREPARE', 'Phase 1: lock rows, write intent, vote.'], ['coord', 'pay', 'PREPARE', ''], ['coord', 'inv', 'PREPARE', ''], ['orders', 'coord', 'yes', ''], ['pay', 'coord', 'yes', ''], ['inv', 'coord', 'yes', 'All yes.'], ['coord', 'orders', 'COMMIT', 'Phase 2.'], ['coord', 'pay', 'COMMIT', ''], ['coord', 'inv', 'COMMIT', 'Locks were held from PREPARE until here.']] },
      { name: 'Saga with compensation', steps: [['coord', 'orders', 'create order (PENDING)', 'Local transaction, committed now.'], ['coord', 'pay', 'charge $40', ''], ['pay', 'coord', 'charged', 'Committed in the payments database.'], ['coord', 'inv', 'reserve items', ''], ['inv', 'coord', 'out of stock', 'This step fails.'], ['coord', 'pay', 'refund $40', 'Compensation for the charge.'], ['coord', 'orders', 'mark CANCELLED', 'Compensation for the order. The system is consistent again — eventually.']] }
    ]
  }
},
{
  id: 'auth', folder: 'f-arch', title: 'Authentication & authorization', mins: 12, level: 'Intermediate', lab: 'flow',
  tags: 'authentication authorization oauth oidc jwt session cookie sso rbac',
  summary: 'Who are you, and what may you do? Sessions, JWTs and the OAuth 2.0 / OpenID Connect flow.',
  hint: 'Step through “Sign in with…” (OAuth code flow) and a classic session cookie.',
  body: `
<h3>Two different questions</h3>
<p><b>Authentication</b> proves identity (password, passkey, SSO). <b>Authorization</b> decides what that identity may do — roles (RBAC), attributes (ABAC) or relationships (“owner of this document”). Check authorization on every request, server-side.</p>
<h3>Sessions vs tokens</h3>
<ul><li><b>Server sessions:</b> after login the server stores a session and sends a random ID in an <code>HttpOnly; Secure; SameSite</code> cookie. Easy to revoke; needs a shared session store when you scale out.</li><li><b>JWTs:</b> a signed token containing claims (user ID, scopes, expiry). Any service can verify the signature without a lookup — stateless and fast — but a token cannot easily be revoked before it expires, so keep access tokens short-lived and use refresh tokens.</li></ul>
<h3>OAuth 2.0 and OpenID Connect</h3>
<p>OAuth lets an app act on a user's behalf without seeing their password: the user signs in at the authorization server, which redirects back with a one-time <b>code</b>; the app's backend exchanges the code (with PKCE) for tokens. OpenID Connect adds an <b>ID token</b> describing who logged in — the basis of “Sign in with Google”.</p>
<h3>Hygiene</h3>
<p>Hash passwords with bcrypt, scrypt or Argon2; enforce HTTPS; rate-limit logins; use multi-factor authentication; never put secrets in JWT payloads — they are signed, not encrypted.</p>`,
  cx: [['', 'Session cookie', 'JWT access token'], ['State', 'Server-side store', 'In the token'], ['Revocation', 'Delete the session', 'Wait for expiry or keep a denylist'], ['Verification', 'Store lookup', 'Signature check']],
  keys: ['Authentication = who; authorization = what they may do.', 'Sessions are revocable; JWTs are stateless and short-lived.', 'OAuth code flow + PKCE; OIDC adds identity.', 'Hash passwords with a slow, salted algorithm.'],
  quiz: [
    { q: 'Why keep JWT access tokens short-lived?', o: ['They are large', 'They are hard to revoke before expiry', 'They are not signed', 'Browsers reject long ones'], a: 1, why: 'Stateless verification means no central place to cancel a stolen token.' },
    { q: 'In the OAuth authorization-code flow, what does the browser receive after login?', o: ['The user’s password', 'A one-time code that the backend exchanges for tokens', 'A refresh token in the URL', 'Nothing'], a: 1, why: 'Tokens are fetched server-to-server, never exposed in the URL.' }
  ],
  flow: {
    nodes: { user: ['Browser', 'user', 0, .5, 'client'], app: ['Your app', 'backend', .42, 1], idp: ['Auth server', 'Google / Okta', .52, 0, 'ext'], api: ['Resource API', '', 1, .55], store: ['Session store', 'Redis', 1, 1, 'store'] },
    scenarios: [
      { name: 'OAuth / OIDC code flow', steps: [['user', 'app', 'click “Sign in”', ''], ['app', 'user', 'redirect to auth server (+ PKCE challenge)', ''], ['user', 'idp', 'log in + consent', 'Password and MFA happen only here.'], ['idp', 'user', 'redirect back ?code=abc', 'A one-time, short-lived code.'], ['user', 'app', 'GET /callback?code=abc', ''], ['app', 'idp', 'code + PKCE verifier', 'Back-channel, server to server.'], ['idp', 'app', 'ID token + access token + refresh token', 'ID token says who logged in (OIDC).'], ['app', 'api', 'GET /me, Bearer access token', ''], ['api', 'api', 'verify JWT signature, expiry, scope', 'No call back to the auth server needed.'], ['api', 'app', 'profile', '']] },
      { name: 'Session cookie', steps: [['user', 'app', 'POST /login (password)', 'Over HTTPS.'], ['app', 'app', 'check bcrypt hash', 'Slow, salted hash on purpose.'], ['app', 'store', 'save session sid → user 42', ''], ['app', 'user', 'Set-Cookie: sid; HttpOnly; Secure', 'JavaScript cannot read it.'], ['user', 'app', 'GET /cart (cookie sent)', ''], ['app', 'store', 'look up sid', 'Logout or revoke = delete this entry.']] }
    ]
  }
},
{
  id: 'observability', folder: 'f-arch', title: 'Observability: logs, metrics & traces', mins: 9, level: 'Intermediate', lab: 'flow',
  tags: 'observability logging metrics tracing opentelemetry alerting slo red use',
  summary: 'Know what your system is doing — and why it is slow — without guessing.',
  hint: 'Follow one request’s trace through several services and find the slow span.',
  body: `
<h3>Three pillars</h3>
<ul><li><b>Metrics:</b> cheap numeric time series — request rate, error rate, latency percentiles, CPU, queue depth. Power dashboards and alerts.</li><li><b>Logs:</b> detailed, timestamped events. Make them structured (JSON) and include a request or trace ID so you can follow one request.</li><li><b>Traces:</b> one request's path through every service as a tree of timed <b>spans</b>, linked by a trace ID passed in headers (W3C <code>traceparent</code>). They show exactly where time went.</li></ul>
<h3>What to watch</h3>
<p>For services, the <b>RED</b> method: Rate, Errors, Duration. For resources, <b>USE</b>: Utilisation, Saturation, Errors. Track p95/p99 latency, not just the average — averages hide the slowest users.</p>
<h3>Alerting</h3>
<p>Alert on symptoms users feel (SLO burn rate, error rate) rather than every CPU spike; route alerts to someone who can act, with a runbook link. Too many noisy alerts train people to ignore them.</p>
<p>OpenTelemetry provides vendor-neutral SDKs for all three signals.</p>`,
  cx: [['Signal', 'Answers', 'Cost'], ['Metrics', 'Is something wrong? How much?', 'Low'], ['Logs', 'What exactly happened?', 'Medium–high'], ['Traces', 'Where did the time go?', 'Medium (sample)']],
  keys: ['Metrics detect, traces locate, logs explain.', 'Propagate a trace ID through every hop.', 'Watch p99 latency and error rate (RED).', 'Alert on user-facing symptoms.'],
  quiz: [
    { q: 'Checkout p99 latency doubled. Which signal pinpoints the slow service fastest?', o: ['CPU metrics', 'A distributed trace of slow requests', 'Access logs of the gateway', 'Disk usage'], a: 1, why: 'Spans show exactly which hop took the extra time.' },
    { q: 'Why look at p99 rather than average latency?', o: ['It is easier to compute', 'Averages hide the slow tail that real users experience', 'p99 is always lower', 'Dashboards require it'], a: 1, why: 'A good average can coexist with 1% of requests taking seconds.' }
  ],
  flow: {
    nodes: { user: ['User', '', 0, .5, 'client'], gw: ['Gateway', 'span 1', .3, .5], orders: ['Orders', 'span 2', .6, .1], pay: ['Payments', 'span 3', .6, .9], db: ['Payments DB', 'span 4', 1, .9, 'store'], tel: ['Telemetry', 'collector', 1, .1, 'ext'] },
    scenarios: [
      { name: 'Tracing a slow request', steps: [['user', 'gw', 'POST /checkout', ''], ['gw', 'gw', 'start trace 7f3a, span 1', 'A trace ID is minted once at the edge.'], ['gw', 'orders', 'traceparent: 7f3a…', 'Propagated in a header.'], ['orders', 'pay', 'traceparent: 7f3a…', ''], ['pay', 'db', 'SELECT … (480 ms!)', 'Missing index — this span dominates.'], ['pay', 'tel', 'spans + logs + metrics', 'Each service exports asynchronously.'], ['orders', 'tel', 'spans', ''], ['tel', 'tel', 'waterfall: DB span = 82%', 'The trace view shows exactly where time went.']] }
    ]
  }
},
{
  id: 'retries-idempotency', folder: 'f-arch', title: 'Retries, backoff & idempotency', mins: 9, level: 'Intermediate', lab: 'retries',
  tags: 'retry exponential backoff jitter idempotency key thundering herd timeout',
  summary: 'Retry safely: spread retries out, and make repeating a request harmless.',
  hint: 'Compare retry strategies after an outage: watch whether the dependency recovers.',
  body: `
<h3>Why retries go wrong</h3>
<p>Transient failures are normal, so clients retry. But if thousands of clients retry immediately or on the same schedule, they hit a recovering service in synchronised waves — a <b>retry storm</b> or <b>thundering herd</b> — and keep it down.</p>
<h3>Backoff and jitter</h3>
<ul><li><b>Exponential backoff:</b> wait 100 ms, 200 ms, 400 ms… between attempts.</li><li><b>Jitter:</b> randomise each wait (e.g. uniformly between 0 and the backoff) so clients desynchronise.</li><li><b>Caps:</b> a maximum delay and a maximum number of attempts; a retry budget so retries stay below, say, 10% of traffic.</li><li>Retry only <b>transient</b> errors (timeouts, 503, 429 with Retry-After), never 400s.</li></ul>
<h3>Idempotency</h3>
<p>A retry may repeat a request that actually succeeded — the response was lost, not the request. Make operations <b>idempotent</b>: the client sends an <b>idempotency key</b> (a UUID per logical operation), and the server stores the result under that key and returns the same result for repeats. Payment APIs such as Stripe work this way. Naturally idempotent operations (“set status = shipped”) need no key; increments do.</p>`,
  cx: [['Strategy', 'Load after an outage'], ['Immediate retries', 'Storm — keeps it down'], ['Fixed delay', 'Synchronised waves'], ['Exponential', 'Fewer but still synchronised waves'], ['Exponential + jitter', 'Smooth, near capacity']],
  code: `async function withRetry(fn, { attempts = 5, base = 100, cap = 5000 } = {}) {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (err) {
      if (i >= attempts - 1 || !err.transient) throw err;
      const wait = Math.random() * Math.min(cap, base * 2 ** i); // full jitter
      await new Promise(r => setTimeout(r, wait));
    }
  }
}
// POST /payments with header  Idempotency-Key: 6f1c…  — safe to retry`,
  keys: ['Back off exponentially and add jitter.', 'Cap attempts and delay; retry only transient errors.', 'Assume any request may be repeated.', 'Idempotency keys make retries of writes safe.'],
  quiz: [
    { q: 'Why add jitter to exponential backoff?', o: ['To make retries faster', 'To desynchronise clients so retries do not arrive in spikes', 'To encrypt requests', 'To reduce payload size'], a: 1, why: 'Random waits spread the load over time.' },
    { q: 'A payment request timed out. How do you retry without double-charging?', o: ['Never retry payments', 'Retry with the same idempotency key', 'Retry with a new key', 'Retry twice and refund once'], a: 1, why: 'The server recognises the key and returns the original result.' }
  ]
},

/* ───── Case Studies ───── */
{
  id: 'chat-system', folder: 'f-cases', title: 'Design a chat app', mins: 14, level: 'Advanced', lab: 'flow',
  tags: 'chat whatsapp messenger websocket presence message ordering delivery receipts',
  summary: 'One-to-one and group messaging with delivery receipts, offline users and ordering.',
  hint: 'Send a message to an online user, then to an offline one.',
  body: `
<h3>Requirements</h3>
<ul><li>One-to-one and group chats, sent/delivered/read receipts, online presence, message history across devices, push notifications when offline.</li><li>Low latency (under ~200 ms end to end), messages never lost, order preserved within a conversation.</li></ul>
<h3>Core design</h3>
<ul><li><b>Connections:</b> each client holds a WebSocket to a chat server. A <b>session registry</b> (e.g. Redis) maps user → server so any server can route to anyone.</li><li><b>Storage:</b> messages go to a write-optimised store partitioned by conversation ID (Cassandra / HBase style), ordered by a per-conversation sequence number or time-sortable ID.</li><li><b>Delivery:</b> persist first, then forward. If the recipient is offline, send a push notification; on reconnect the client syncs everything after the last sequence it saw.</li><li><b>Receipts</b> are just small messages flowing back.</li></ul>
<h3>Groups and scale</h3>
<p>Small groups fan out to each member's connection; very large groups or channels store once and let clients pull. Presence updates are batched and only sent to contacts who are looking. Media goes to object storage and is shared as a link. End-to-end encryption (e.g. the Signal protocol) means servers route ciphertext they cannot read.</p>`,
  cx: [['Concern', 'Choice'], ['Transport', 'WebSocket per device'], ['Routing', 'Session registry user → server'], ['Messages', 'Partitioned by conversation, sequence-ordered'], ['Offline', 'Push notification + sync on reconnect']],
  keys: ['Persist before forwarding — never lose messages.', 'A registry routes to the server holding the socket.', 'Per-conversation sequence numbers give ordering and sync.', 'Push notifications for offline devices.'],
  quiz: [
    { q: 'A user reconnects after a day offline. How does the app fetch missed messages?', o: ['Re-download the whole history', 'Ask for messages after the last sequence number it has', 'Wait for senders to resend', 'Poll every conversation every second'], a: 1, why: 'Sequence numbers make sync incremental.' },
    { q: 'Why store a message before forwarding it to the recipient?', o: ['To compress it', 'So it survives crashes and offline recipients', 'Because WebSockets require it', 'To encrypt it'], a: 1, why: 'Durability first; delivery can be retried.' }
  ],
  flow: {
    nodes: { alice: ['Alice', 'phone', 0, .2, 'client'], s1: ['Chat server 1', 'WebSockets', .33, .2], reg: ['Session registry', 'user → server', .66, 0, 'store'], db: ['Message store', 'by conversation', .33, 1, 'store'], s2: ['Chat server 2', 'WebSockets', .66, .55], bob: ['Bob', 'phone', 1, .55, 'client'], push: ['Push service', 'APNs / FCM', 1, 1, 'ext'] },
    scenarios: [
      { name: 'Recipient online', steps: [['alice', 's1', 'msg to Bob (client id c91)', 'Over Alice’s WebSocket.'], ['s1', 'db', 'persist, seq 881', 'Durable before anything else.'], ['s1', 'alice', 'sent ✓', ''], ['s1', 'reg', 'where is Bob?', ''], ['reg', 's1', 'server 2', ''], ['s1', 's2', 'deliver seq 881', 'Server-to-server, or via pub/sub.'], ['s2', 'bob', 'message', ''], ['bob', 's2', 'delivered ✓✓', 'Receipts flow back the same way.']] },
      { name: 'Recipient offline', steps: [['alice', 's1', 'msg to Bob', ''], ['s1', 'db', 'persist, seq 882', ''], ['s1', 'reg', 'where is Bob?', ''], ['reg', 's1', 'offline', ''], ['s1', 'push', 'notify Bob’s devices', ''], ['push', 'bob', 'push notification', 'Later, Bob opens the app.'], ['bob', 's2', 'connect, last seq = 881', ''], ['s2', 'db', 'fetch seq > 881', 'Incremental sync.'], ['s2', 'bob', 'message 882', '']] }
    ]
  }
},
{
  id: 'news-feed', folder: 'f-cases', title: 'Design a news feed', mins: 13, level: 'Advanced', lab: 'feed',
  tags: 'news feed timeline fan out on write fan out on read celebrity ranking twitter',
  summary: 'Build every user’s home timeline: push to followers, pull for celebrities, rank and cache.',
  hint: 'Change the follower counts and compare the cost of pushing versus pulling.',
  body: `
<h3>Requirements</h3>
<p>Users post; each user's home feed shows recent posts from accounts they follow, quickly, for hundreds of millions of users. Reads vastly outnumber writes.</p>
<h3>Fan-out on write (push)</h3>
<p>When someone posts, append the post ID to each follower's precomputed timeline (often a capped list in Redis). Reading a feed is then a single cheap lookup. The cost lands on writes — and explodes for an account with 50 million followers.</p>
<h3>Fan-out on read (pull)</h3>
<p>At read time, fetch recent posts from everyone the user follows and merge them. Writes are trivial, but every feed load does hundreds of lookups.</p>
<h3>The hybrid</h3>
<p>Push for ordinary accounts; for celebrities, skip the fan-out and merge their recent posts in at read time. Inactive users can be skipped during fan-out and rebuilt on their next visit.</p>
<h3>The rest of the system</h3>
<ul><li>Post service stores posts (ID, author, text, media link) sharded by post ID; media lives in object storage behind a CDN.</li><li>A graph service stores who follows whom.</li><li>Fan-out runs asynchronously from a queue.</li><li>Ranking re-orders candidates by predicted engagement; feeds are paginated with cursors.</li></ul>`,
  cx: [['Approach', 'Write cost', 'Read cost', 'Weak spot'], ['Push', 'O(followers)', 'O(1)', 'Celebrities'], ['Pull', 'O(1)', 'O(followed)', 'Heavy readers'], ['Hybrid', 'Bounded', 'Small merge', 'Complexity']],
  keys: ['Push makes reads cheap; pull makes writes cheap.', 'Celebrities break pure push — use a hybrid.', 'Fan out asynchronously via a queue.', 'Store IDs in timelines; hydrate posts from cache.'],
  quiz: [
    { q: 'Why not push a celebrity’s post to all 50 million follower timelines?', o: ['It is illegal', 'One post would trigger 50 million writes and delay delivery', 'Timelines cannot hold it', 'Followers would see it twice'], a: 1, why: 'Merging their posts at read time is far cheaper.' },
    { q: 'What does a precomputed home timeline usually store?', o: ['Full post content and images', 'Post IDs, hydrated from a cache at read time', 'Only the latest post', 'User passwords'], a: 1, why: 'IDs are small, and post edits do not require rewriting millions of timelines.' }
  ]
},
{
  id: 'video-streaming', folder: 'f-cases', title: 'Design video streaming', mins: 13, level: 'Advanced', lab: 'flow',
  tags: 'youtube netflix video upload transcode hls dash adaptive bitrate cdn',
  summary: 'Upload once, transcode to many sizes, stream segments from the edge with adaptive bitrate.',
  hint: 'Follow a video from upload through transcoding to a viewer’s player.',
  body: `
<h3>Upload path</h3>
<p>Large files upload in resumable chunks directly to object storage. An upload event enqueues a processing job, and the video's metadata is stored with a status of “processing”.</p>
<h3>Transcoding</h3>
<p>Workers convert the original into several resolutions and bitrates (240p to 4K) and codecs, and cut each into short <b>segments</b> of a few seconds. A <b>manifest</b> (HLS <code>.m3u8</code> or DASH <code>.mpd</code>) lists every rendition and segment. The work is split into independent tasks — a DAG per video — so it parallelises across many machines.</p>
<h3>Playback</h3>
<p>The player downloads the manifest, then segments, from a CDN. <b>Adaptive bitrate</b> streaming measures throughput and buffer health and switches renditions between segments, so playback adapts instead of stalling. Popular videos sit in edge caches; long-tail videos are fetched from origin on demand.</p>
<h3>Around it</h3>
<p>View counts are aggregated asynchronously from events; recommendations, comments and search are separate services; DRM encrypts premium content. Storage cost is large, so cold renditions can move to cheaper tiers.</p>`,
  cx: [['Stage', 'Key idea'], ['Upload', 'Resumable chunks straight to object storage'], ['Transcode', 'Parallel jobs per rendition and segment'], ['Package', 'Segments + HLS/DASH manifest'], ['Deliver', 'CDN + adaptive bitrate in the player']],
  keys: ['Resumable uploads to object storage.', 'Transcode asynchronously into many renditions.', 'Short segments + a manifest enable adaptive bitrate.', 'The CDN carries almost all playback traffic.'],
  quiz: [
    { q: 'What lets a player switch quality mid-video without restarting?', o: ['One big MP4 file', 'Short segments in several renditions listed in a manifest', 'WebSockets', 'A bigger buffer only'], a: 1, why: 'The player can fetch the next segment from a different rendition.' },
    { q: 'Why transcode asynchronously via a queue?', o: ['To make uploads fail less', 'Transcoding is slow and bursty; workers scale independently of uploads', 'Queues compress video', 'The CDN requires it'], a: 1, why: 'Uploads finish fast; processing scales with demand.' }
  ],
  flow: {
    nodes: { creator: ['Creator', '', 0, .15, 'client'], up: ['Upload service', '', .33, .15], raw: ['Raw storage', 'originals', .66, 0, 'store'], q: ['Job queue', '', .66, .45], tw: ['Transcoders', 'worker fleet', 1, .45], seg: ['Segment storage', 'renditions', 1, 1, 'store'], cdn: ['CDN', '', .5, 1], viewer: ['Viewer', 'player', 0, 1, 'client'] },
    scenarios: [
      { name: 'Upload → watch', steps: [['creator', 'up', 'upload in 8 MB chunks', 'Resumable: a dropped connection loses one chunk, not the file.'], ['up', 'raw', 'store original', ''], ['up', 'q', 'job: video 77', 'Metadata status = processing.'], ['q', 'tw', 'tasks per rendition', '240p, 480p, 720p, 1080p, 4K in parallel.'], ['tw', 'seg', '4-second segments + manifest', 'Status → ready.'], ['viewer', 'cdn', 'GET 77/master.m3u8', ''], ['cdn', 'seg', 'miss → fetch', 'Popular videos are already at the edge.'], ['cdn', 'viewer', 'manifest + segments', 'The player starts low, then climbs to 1080p as throughput allows (ABR).']] }
    ]
  }
},
{
  id: 'ride-sharing', folder: 'f-cases', title: 'Design ride sharing', mins: 13, level: 'Advanced', lab: 'geo',
  tags: 'uber lyft ride sharing geohash quadtree location matching proximity',
  summary: 'Track moving drivers and find the nearest ones fast with geospatial indexing.',
  hint: 'Click the map to place a rider and change precision to see how many drivers are checked.',
  body: `
<h3>Requirements</h3>
<p>Drivers send their location every few seconds; riders request a ride and get matched with a nearby available driver within seconds. Locations change constantly, so the index takes a huge write rate.</p>
<h3>Finding nearby drivers</h3>
<p>Scanning every driver is too slow. Divide the map into cells:</p>
<ul><li><b>Geohash</b> interleaves latitude and longitude bits into a string; nearby points usually share a prefix, and longer strings mean smaller cells.</li><li><b>Quadtrees</b> split busy areas into smaller cells adaptively.</li><li><b>H3</b> (hexagons) or S2 (cells on a sphere) give more uniform neighbours.</li></ul>
<p>To search, look up the rider's cell <em>and its neighbours</em> (the closest driver may be just across a boundary), then rank candidates by actual road distance and ETA.</p>
<h3>System sketch</h3>
<ul><li>Location updates over a persistent connection go to an in-memory geo index (e.g. Redis GEO), sharded by region; history goes to a log for analytics.</li><li>A matching service offers the ride to the best driver with a timeout, then the next.</li><li>Trip state lives in a durable database; pricing reacts to supply and demand per cell.</li></ul>`,
  cx: [['Index', 'Strength'], ['Geohash', 'Simple string prefixes, works in key–value stores'], ['Quadtree', 'Adapts cell size to density'], ['H3 / S2', 'Uniform neighbours, global coverage']],
  keys: ['Bucket locations into cells; search the cell and its neighbours.', 'Shared prefixes mean nearby cells.', 'Keep the hot location index in memory, sharded by region.', 'Rank candidates by real ETA, not straight-line distance.'],
  quiz: [
    { q: 'Why search neighbouring cells, not just the rider’s cell?', o: ['To find more expensive rides', 'The nearest driver may be just across a cell boundary', 'Geohash requires it', 'To balance load'], a: 1, why: 'Cell edges are arbitrary lines on the map.' },
    { q: 'A longer geohash string means…', o: ['A larger cell', 'A smaller, more precise cell', 'A different city', 'More drivers'], a: 1, why: 'Each extra character adds bits, subdividing the cell.' }
  ]
},
{
  id: 'web-crawler', folder: 'f-cases', title: 'Design a web crawler', mins: 12, level: 'Advanced', lab: 'flow',
  tags: 'web crawler frontier politeness robots.txt dedupe bloom filter',
  summary: 'Fetch billions of pages politely, without loops or duplicates.',
  hint: 'Follow one URL through the crawl loop: fetch, store, extract, filter, enqueue.',
  body: `
<h3>The crawl loop</h3>
<ol><li>Take a URL from the <b>frontier</b> (the queue of URLs to visit).</li><li>Resolve DNS (cached — DNS is a hidden bottleneck), check <code>robots.txt</code>, fetch the page.</li><li>Store the content; skip it if its content hash matches a page already stored (mirrors, duplicates).</li><li>Extract links, normalise them (lowercase host, strip fragments) and drop ones already seen.</li><li>Add new URLs to the frontier.</li></ol>
<h3>Politeness and priority</h3>
<p>The frontier is not a plain FIFO queue. It keeps per-host queues so each site gets at most one connection and a delay between requests, and it prioritises important or frequently changing pages (by PageRank-style scores or update history).</p>
<h3>Scale</h3>
<p>Billions of URLs: the “seen” set uses a Bloom filter in front of a disk-based store; the frontier is partitioned by host hash across machines so one host's URLs live on one worker. Fetchers are I/O-bound, so each runs many concurrent connections.</p>
<h3>Traps</h3>
<p>Infinite calendars, session IDs in URLs and spider traps generate endless links: cap depth and URLs per host, and detect near-duplicate content.</p>`,
  cx: [['Component', 'Job'], ['Frontier', 'Prioritised, per-host queues'], ['Fetcher', 'Politeness, robots.txt, concurrency'], ['Seen filter', 'Bloom filter + store'], ['Content store', 'Pages + content hashes for dedupe']],
  keys: ['Frontier = prioritised, per-host, polite.', 'Cache DNS and respect robots.txt.', 'Deduplicate both URLs (Bloom filter) and content (hashes).', 'Partition by host; guard against traps.'],
  quiz: [
    { q: 'Why does the frontier keep a separate queue per host?', o: ['To sort alphabetically', 'To limit the request rate to each site (politeness)', 'To save memory', 'Because DNS requires it'], a: 1, why: 'Hammering one site would get you blocked and harm the site.' },
    { q: 'Which structure cheaply answers “have we seen this URL?” for billions of URLs?', o: ['A linked list', 'A Bloom filter', 'A stack', 'A trie in one machine’s RAM'], a: 1, why: 'Small and fast; a rare false positive only skips a page.' }
  ],
  flow: {
    nodes: { frontier: ['URL frontier', 'per-host queues', 0, .5, 'store'], fetch: ['Fetchers', 'async I/O', .36, .1], dns: ['DNS cache', '', .7, 0, 'store'], web: ['The web', 'robots.txt', 1, .35, 'ext'], store: ['Content store', 'pages + hashes', 1, .95, 'store'], parse: ['Link extractor', '', .62, .62], seen: ['Seen filter', 'Bloom filter', .3, .95, 'store'] },
    scenarios: [
      { name: 'Crawl loop', steps: [['frontier', 'fetch', 'next URL (host not hit in 2 s)', 'Politeness enforced by per-host queues.'], ['fetch', 'dns', 'resolve host', 'Cached for speed.'], ['fetch', 'web', 'GET page (robots.txt allows)', ''], ['web', 'fetch', 'HTML', ''], ['fetch', 'store', 'save + content hash', 'Identical content already stored? Skip processing.'], ['fetch', 'parse', 'extract links', 'Normalise every URL.'], ['parse', 'seen', '57 links: seen before?', ''], ['seen', 'frontier', '12 new URLs', 'Only unseen URLs are enqueued, with priorities.']] }
    ]
  }
}
);
