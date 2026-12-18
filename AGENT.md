# AGENT.md

## Project summary

This repository is an Angular 21 standalone ecommerce storefront named `ECommerceStore`.
It uses TypeScript, RxJS, Angular Router, PrimeNG, PrimeIcons, and Tailwind CSS/PrimeUI integrations.
The app connects directly to a hosted ASP.NET backend, configured in `src/environments/environment.ts`.

There is no separate local backend in this repository.

## Key commands

- Install dependencies: `npm install`
- Start the development server: `npm start`
- Build the app: `npm run build`
- Build without production optimization: `npm run build -- --configuration development`
- Run unit tests: `npm test`
- Watch development build: `npm run watch`

The Angular CLI uses npm as configured in `angular.json`.

## Repository layout

- `src/main.ts`: application bootstrap entry point.
- `src/app/app.ts`: root standalone component.
- `src/app/app.config.ts`: router, PrimeNG, HTTP client, and interceptor providers.
- `src/app/app.routes.ts`: route definitions and lazy-loaded route components.
- `src/app/app.html`: global navbar, router outlet, and footer shell.
- `src/app/Components/`: standalone page and layout components.
- `src/app/Services/`: HTTP and UI support services.
- `src/app/AuthServices/`: authentication and token state services.
- `src/app/Interceptors/`: JWT and HTTP error interceptors.
- `src/app/Gards/`: route guards. The folder name is currently misspelled and should be preserved unless renaming it intentionally.
- `src/app/Interfaces/`: TypeScript API and view-model interfaces.
- `src/styles.css`: global Tailwind and PrimeUI imports.
- `public/`: static public assets.
- `dist/`: generated build output; do not edit directly.
- `node_modules/`: dependencies; do not edit directly.

## Routes

All application routes are standalone and lazy loaded in `src/app/app.routes.ts`.

- `/`: paginated product catalog.
- `/all-category`: category view placeholder or future category entry.
- `/category-layout/:id`: products filtered by category.
- `/search-layout/:srh`: paginated product search.
- `/product-details/:id`: product detail and add-to-cart view.
- `/signup`: registration form.
- `/signin`: login form.
- `/cart-layout`: cart and checkout view; protected by `cartgardGuard`.
- `/order-layout`: order history; protected by `cartgardGuard`.

The guard currently allows access only when both `token` and `CartId` exist in `localStorage`.
It does not redirect unauthorized users to `/signin`; when changing it, preserve or explicitly add intended redirect behavior.

## HTTP and authentication architecture

The API base URL is configured as `environment.apiUrl` in `src/environments/environment.ts`.
Use that value for backend endpoint and asset URLs so the host can be changed centrally.

HTTP services:

- `ProductService`: paginated product listing.
- `CategoryService`: category names and category products.
- `SearchService`: search suggestions and paginated search results.
- `ProductDetailsService`: product detail lookup.
- `CartService`: get, add, and remove cart items.
- `OrderService`: create and retrieve orders.
- `AuthService`: login and registration.

Authentication state is stored in `localStorage`:

- `token`: bearer JWT.
- `CartId`: numeric cart identifier.
- `email` is declared in `TokenService` but is not currently persisted.

`jwtInterceptorInterceptor` attaches the bearer token to every HTTP request.
`errorInterceptorInterceptor` currently logs server status 500 responses and rethrows errors.
Components commonly handle API errors in their own `subscribe` callbacks.

## Component patterns

- Components are standalone Angular components.
- Routes use `loadComponent` for lazy loading.
- Dependency injection primarily uses `inject(...)`.
- Reactive state uses signals and computed signals in newer components.
- RxJS `Observable` streams are also used directly, especially for route-param-driven searches.
- PrimeNG modules are imported per component.
- PrimeNG `MessageService` is provided locally on components that use toasts.
- Reactive forms use `FormBuilder` and `FormGroup`.
- Forms should be marked with `markAllAsTouched()` before submission.

## Data and image conventions

Core interfaces live in `src/app/Interfaces/`.

Important response shapes include:

- `PagedResult<T>`: `items`, `pageNumber`, `pageSize`, `totalCount`, `totalPages`, `hasPrevious`, `hasNext`.
- `ProductInterface` and `ProductdetailsInterface`: product data and image arrays.
- `categoriesInterface`: category id and name.
- `CartItemsInterface` and `CartItem`: cart line items and nested product data.
- `CreateOrderInterface`: order items, payment method, shipping method, and shipping address.
- `GetOrderInterface`: order totals, statuses, and order items.

Product image URLs are backend-relative or returned as paths.
Several components prefix image paths with `environment.apiUrl`.
Do not assume every returned URL is absolute.

## Styling

- Global CSS uses Tailwind CSS plus `tailwindcss-primeui`.
- PrimeIcons are loaded globally.
- PrimeNG Aura theme is configured in `app.config.ts`.
- Each component may have a colocated `.css` file.
- Preserve standalone component template/style bindings (`templateUrl`, `styleUrl`).

## Testing

The project uses Angular's unit-test target with Vitest/jsdom and TypeScript spec configuration.
Most source folders contain `.spec.ts` files, but many are generated placeholders and should not be treated as complete coverage.

When changing behavior:

- Add or update the nearest colocated `.spec.ts`.
- Exercise HTTP services with mocked `HttpClient` behavior where practical.
- Run `npm test -- --watch=false` if the Angular CLI supports passing it in the installed environment.
- Run `npm run build -- --configuration development` for template and strict type validation.

## Engineering conventions

- Use 2-space indentation and semicolons in TypeScript.
- Use single quotes for imports and strings unless the existing file uses a consistent alternative.
- Keep components standalone and route lazy loaded.
- Use `inject(...)` for new Angular dependencies when consistent with surrounding code.
- Type API responses and subscriptions instead of relying on `any`.
- Keep HTTP endpoint definitions in `Services/` or `AuthServices/`, not in templates.
- Use RxJS operators for route-param and search stream composition.
- Clean up subscriptions with route/lifecycle or `takeUntilDestroyed` patterns where needed.
- Do not store passwords or tokens in source code or committed configuration.

## Known implementation caveats

- `src/app/Gards/` is intentionally spelled differently from standard Angular naming conventions in the current codebase.
- `cartgardGuard` is misspelled and should remain consistent until a deliberate rename is requested.
- Cart quantity is not returned by the cart API in `CartLayout`; the component currently defaults quantity to `1`.
- Checkout posts an order and immediately navigates to the order page without checking the result.
- `Navbar` contains a malformed `of([])` fallback implementation; `of` is not imported and the local fallback function throws.
- Signup calls the registration API before checking whether the form is invalid, and may also run a success toast after the API request.
- `AllCategory` currently has no implementation.
- Profile and wishlist links point to routes that are not registered.
- Several components use `console.log` and `console.error` for API/debug output.
- Image URL joining can create malformed URLs when a returned path is already absolute.
- The JWT is decoded atob-side in `TokenService`; malformed payloads trigger logout as a fail-safe.

When implementing fixes, preserve existing API contracts and route names unless the task explicitly requests a broader redesign.
