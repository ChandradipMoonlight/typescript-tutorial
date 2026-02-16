/**
 * ============================================
 * CONCEPT: Advanced Utility Types
 * ============================================
 * 
 * Advanced utility types:
 * - Parameters<T>
 * - ReturnType<T>
 * - ConstructorParameters<T>
 * - InstanceType<T>
 * - Awaited<T>
 * - ThisType<T>
 * 
 * WHY IT MATTERS:
 * - Extract types from functions
 * - Type inference
 * - Better type composition
 * - Advanced patterns
 * 
 * REAL-WORLD USAGE:
 * - Higher-order functions
 * - Decorators
 * - Middleware
 * - Event handlers
 */

// ============================================
// EXAMPLE 1: Middleware System with Utility Types
// ============================================
// Real-world scenario: Express-like middleware system

interface Request {
    method: string;
    url: string;
    headers: Record<string, string>;
    body?: unknown;
}

interface Response {
    statusCode: number;
    headers: Record<string, string>;
    body?: unknown;
}

type NextFunction = () => void;

// Extract middleware function type
type Middleware = (req: Request, res: Response, next: NextFunction) => void;

// Extract parameters from middleware
type MiddlewareParams = Parameters<Middleware>; // [Request, Response, NextFunction]

// Extract return type
type MiddlewareReturn = ReturnType<Middleware>; // void

// Create middleware type
type CreateMiddleware<T extends Middleware> = T;

// Middleware implementations
const loggerMiddleware: Middleware = (req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
};

const authMiddleware: Middleware = (req, res, next) => {
    const token = req.headers["authorization"];
    if (!token) {
        res.statusCode = 401;
        res.body = { error: "Unauthorized" };
        return;
    }
    next();
};

const errorHandler: Middleware = (req, res, next) => {
    try {
        next();
    } catch (error) {
        res.statusCode = 500;
        res.body = { error: "Internal Server Error" };
    }
};

class MiddlewareStack {
    private middlewares: Middleware[] = [];
    
    use(middleware: Middleware): void {
        this.middlewares.push(middleware);
    }
    
    execute(req: Request, res: Response): void {
        let index = 0;
        
        const next: NextFunction = () => {
            if (index < this.middlewares.length) {
                const middleware = this.middlewares[index++];
                middleware(req, res, next);
            }
        };
        
        next();
    }
}

// Usage
const stack = new MiddlewareStack();
stack.use(loggerMiddleware);
stack.use(authMiddleware);
stack.use(errorHandler);

const req: Request = {
    method: "GET",
    url: "/api/users",
    headers: { authorization: "Bearer token123" }
};

const res: Response = {
    statusCode: 200,
    headers: {}
};

stack.execute(req, res);
// Expected Output: [2024-01-15T10:30:00.000Z] GET /api/users

// ============================================
// EXAMPLE 2: Event System with Utility Types
// ============================================
// Real-world scenario: Type-safe event emitter

// Event handler type
type EventHandler<T = void> = (data: T) => void;

// Event map type
type EventMap = Record<string, unknown>;

// Extract event data type
type EventData<T extends EventMap, K extends keyof T> = T[K];

class EventEmitter<T extends EventMap> {
    private handlers: Map<keyof T, Set<EventHandler<any>>> = new Map();
    
    // Register event handler
    on<K extends keyof T>(
        event: K,
        handler: EventHandler<EventData<T, K>>
    ): void {
        if (!this.handlers.has(event)) {
            this.handlers.set(event, new Set());
        }
        this.handlers.get(event)!.add(handler);
        console.log(`Registered handler for event: ${String(event)}`);
    }
    
    // Remove event handler
    off<K extends keyof T>(
        event: K,
        handler: EventHandler<EventData<T, K>>
    ): void {
        const handlers = this.handlers.get(event);
        if (handlers) {
            handlers.delete(handler);
        }
    }
    
    // Emit event
    emit<K extends keyof T>(
        event: K,
        data: EventData<T, K>
    ): void {
        const handlers = this.handlers.get(event);
        if (handlers) {
            handlers.forEach(handler => handler(data));
        }
    }
    
    // Remove all handlers for event
    removeAllListeners<K extends keyof T>(event?: K): void {
        if (event) {
            this.handlers.delete(event);
        } else {
            this.handlers.clear();
        }
    }
}

// Define event map
interface AppEvents {
    userCreated: { id: string; name: string; email: string };
    userUpdated: { id: string; changes: Record<string, unknown> };
    orderPlaced: { orderId: string; total: number };
    error: { message: string; code: number };
}

// Usage
const emitter = new EventEmitter<AppEvents>();

// Register handlers with type safety
emitter.on("userCreated", (data) => {
    console.log(`User created: ${data.name} (${data.email})`);
    // TypeScript knows data has id, name, email
});

emitter.on("orderPlaced", (data) => {
    console.log(`Order placed: ${data.orderId} - Total: $${data.total}`);
    // TypeScript knows data has orderId and total
});

emitter.on("error", (data) => {
    console.error(`Error [${data.code}]: ${data.message}`);
    // TypeScript knows data has message and code
});

// Emit events with type safety
emitter.emit("userCreated", {
    id: "user-1",
    name: "John Doe",
    email: "john@example.com"
});
// Expected Output: Registered handler for event: userCreated
// Expected Output: User created: John Doe (john@example.com)

emitter.emit("orderPlaced", {
    orderId: "order-123",
    total: 299.99
});
// Expected Output: Registered handler for event: orderPlaced
// Expected Output: Order placed: order-123 - Total: $299.99

// ============================================
// BONUS: Constructor and Instance Types
// ============================================

class User {
    constructor(
        public id: string,
        public name: string
    ) {}
    
    greet(): string {
        return `Hello, I'm ${this.name}`;
    }
}

// Extract constructor parameters
type UserConstructorParams = ConstructorParameters<typeof User>; // [string, string]

// Extract instance type
type UserInstance = InstanceType<typeof User>; // User

// Factory function using utility types
function createUser(
    ...args: ConstructorParameters<typeof User>
): InstanceType<typeof User> {
    return new User(...args);
}

const user = createUser("user-1", "John Doe");
console.log("\nCreated user:", user.greet());
// Expected Output: Created user: Hello, I'm John Doe

// ============================================
// BONUS: Async Utility Types
// ============================================

// Awaited: Unwrap Promise type
type AsyncUser = Promise<User>;
type SyncUser = Awaited<AsyncUser>; // User

async function fetchUser(): Promise<User> {
    return new User("user-1", "John Doe");
}

// Extract return type from async function
type FetchUserReturn = Awaited<ReturnType<typeof fetchUser>>; // User

fetchUser().then(user => {
    console.log("Fetched user:", user.greet());
    // Expected Output: Fetched user: Hello, I'm John Doe
});

// ============================================
// BONUS: ThisType for Context Binding
// ============================================

interface CalculatorContext {
    add(a: number, b: number): number;
    subtract(a: number, b: number): number;
    multiply(a: number, b: number): number;
}

function createCalculator(): CalculatorContext {
    return {
        add: (a, b) => a + b,
        subtract: (a, b) => a - b,
        multiply: (a, b) => a * b
    };
}

const calc = createCalculator();
console.log(`\n10 + 5 = ${calc.add(10, 5)}`);
// Expected Output: 10 + 5 = 15

console.log(`10 * 5 = ${calc.multiply(10, 5)}`);
// Expected Output: 10 * 5 = 50
