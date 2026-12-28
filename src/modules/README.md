# Domain modules

Each product module uses these layers:

- `domain`: pure entities, value objects, policies, and engines;
- `application`: commands, queries, use cases, ports, and data-transfer types;
- `infrastructure`: Prisma repositories and external adapters;
- `presentation`: Server Actions, Route Handlers, validation schemas, and view-model mapping;
- `contracts`, or `application/contracts`: the deliberately public cross-module interface.

## Dependency direction

- Domain code may depend only on its own domain and the shared kernel.
- Application code may depend on its own domain and application layer.
- Infrastructure code may implement application ports and use its own domain.
- Presentation code may call its own application layer.
- A module may access another module only through that module's public contracts.
- Domain code must not import React, Next.js, Prisma, Auth.js, Node runtime APIs, or another module.

Run the executable architecture check with:

```bash
npm run boundaries
```

The checker parses static imports, exports, and dynamic imports with the TypeScript parser. It rejects layer inversions, framework imports in domain code, misplaced module source files, and access to another module's private implementation. Tests, declarations, and non-TypeScript documentation files are excluded.

These checks complement code review. Application authorization, tenant isolation, DTO minimization, and database ownership remain runtime and integration-test responsibilities.
