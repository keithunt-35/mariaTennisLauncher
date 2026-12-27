# Domain modules

Each product module uses these layers when implementation begins:

- `domain`: pure entities, value objects, policies, and engines;
- `application`: commands, queries, ports, and data-transfer types;
- `infrastructure`: Prisma repositories and external adapters;
- `presentation`: server actions, validation schemas, and view-model mapping.

Domain code must not import React, Next.js, Auth.js, Prisma, or another module's infrastructure. Cross-module behavior uses application ports or immutable domain events.
