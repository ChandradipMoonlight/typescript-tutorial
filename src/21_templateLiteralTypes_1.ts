/**
 * ============================================
 * CONCEPT: Template Literal Types
 * ============================================
 * 
 * Template literal types allow you to create string literal types
 * by combining string literals.
 * 
 * WHY IT MATTERS:
 * - Type-safe string manipulation
 * - API route types
 * - CSS class names
 * - ID generation
 * 
 * REAL-WORLD USAGE:
 * - API endpoints
 * - CSS-in-JS
 * - Route definitions
 * - Event names
 */

// ============================================
// EXAMPLE 1: Type-Safe API Routes
// ============================================
// Real-world scenario: RESTful API with type safety

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

type ApiRoute = 
    | "/api/users"
    | "/api/users/:id"
    | "/api/posts"
    | "/api/posts/:id"
    | "/api/posts/:id/comments"
    | "/api/products"
    | "/api/products/:id";

// Create route with method
type RouteWithMethod = `${HttpMethod} ${ApiRoute}`;

// Extract route from method + route
type ExtractRoute<T extends RouteWithMethod> = T extends `${HttpMethod} ${infer R}` ? R : never;

// Extract method from route
type ExtractMethod<T extends RouteWithMethod> = T extends `${infer M} ${ApiRoute}` ? M : never;

// Extract parameter from route
type ExtractParams<T extends ApiRoute> = T extends `${string}:${infer Param}/${infer Rest}`
    ? Param | ExtractParams<`/${Rest}`>
    : T extends `${string}:${infer Param}`
    ? Param
    : never;

// Route handler type
type RouteHandler<T extends RouteWithMethod> = (
    params: ExtractParams<ExtractRoute<T>> extends never
        ? {}
        : Record<ExtractParams<ExtractRoute<T>>, string>,
    body?: unknown
) => Promise<unknown>;

class ApiRouter {
    private routes: Map<RouteWithMethod, RouteHandler<any>> = new Map();
    
    register<T extends RouteWithMethod>(
        route: T,
        handler: RouteHandler<T>
    ): void {
        this.routes.set(route, handler);
        console.log(`Registered route: ${route}`);
    }
    
    async handle(
        method: HttpMethod,
        route: ApiRoute,
        params: Record<string, string> = {},
        body?: unknown
    ): Promise<unknown> {
        const routeKey = `${method} ${route}` as RouteWithMethod;
        const handler = this.routes.get(routeKey);
        
        if (!handler) {
            throw new Error(`Route not found: ${routeKey}`);
        }
        
        return handler(params, body);
    }
}

// Usage
const router = new ApiRouter();

// Register routes with type safety
router.register("GET /api/users", async () => {
    return { users: [] };
});

router.register("GET /api/users/:id", async (params) => {
    // TypeScript knows params has 'id' property
    return { user: { id: params.id } };
});

router.register("POST /api/posts", async (_, body) => {
    return { post: body };
});

router.register("GET /api/posts/:id/comments", async (params) => {
    // TypeScript knows params has 'id' property
    return { comments: [] };
});

// Handle requests
router.handle("GET", "/api/users");
// Expected Output: Registered route: GET /api/users

router.handle("GET", "/api/users/:id", { id: "123" });
// Expected Output: Registered route: GET /api/users/:id

// ============================================
// EXAMPLE 2: CSS Class Name Generation
// ============================================
// Real-world scenario: Type-safe CSS class utilities

type Color = "red" | "blue" | "green" | "yellow" | "purple";
type Size = "sm" | "md" | "lg" | "xl";
type Variant = "primary" | "secondary" | "outline" | "ghost";

// Generate button class names
type ButtonClass = `btn-${Variant}-${Size}`;

// Generate color class names
type ColorClass = `text-${Color}` | `bg-${Color}` | `border-${Color}`;

// Generate spacing classes
type Spacing = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12;
type SpacingClass = `p-${Spacing}` | `m-${Spacing}` | `px-${Spacing}` | `py-${Spacing}`;

// Combined utility classes
type UtilityClass = ButtonClass | ColorClass | SpacingClass;

class StyleBuilder {
    private classes: Set<string> = new Set();
    
    addClass<T extends UtilityClass>(className: T): this {
        this.classes.add(className);
        return this;
    }
    
    build(): string {
        return Array.from(this.classes).join(" ");
    }
}

// Usage
const styles = new StyleBuilder()
    .addClass("btn-primary-md")
    .addClass("text-blue")
    .addClass("bg-white")
    .addClass("p-4")
    .addClass("m-2")
    .build();

console.log("CSS Classes:", styles);
// Expected Output: CSS Classes: btn-primary-md text-blue bg-white p-4 m-2

// ============================================
// BONUS: Event Name Generation
// ============================================

type EventCategory = "user" | "order" | "product" | "payment";
type EventAction = "created" | "updated" | "deleted" | "viewed";

type EventName = `${EventCategory}:${EventAction}`;

class EventEmitter {
    private handlers: Map<EventName, Set<() => void>> = new Map();
    
    on(event: EventName, handler: () => void): void {
        if (!this.handlers.has(event)) {
            this.handlers.set(event, new Set());
        }
        this.handlers.get(event)!.add(handler);
    }
    
    emit(event: EventName): void {
        const handlers = this.handlers.get(event);
        if (handlers) {
            handlers.forEach(handler => handler());
        }
    }
}

const emitter = new EventEmitter();

emitter.on("user:created", () => console.log("User created"));
emitter.on("order:updated", () => console.log("Order updated"));

emitter.emit("user:created");
// Expected Output: User created
