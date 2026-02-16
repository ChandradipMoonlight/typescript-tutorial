/**
 * ============================================
 * CONCEPT: Design Patterns with TypeScript
 * ============================================
 * 
 * Common design patterns implemented with TypeScript:
 * - Singleton
 * - Factory
 * - Observer
 * - Strategy
 * - Builder
 * 
 * WHY IT MATTERS:
 * - Code organization
 * - Reusability
 * - Maintainability
 * - Best practices
 * 
 * REAL-WORLD USAGE:
 * - Service layers
 * - State management
 * - Event systems
 * - API clients
 */

// ============================================
// EXAMPLE 1: Singleton Pattern
// ============================================
// Real-world scenario: Database connection manager

class DatabaseConnection {
    private static instance: DatabaseConnection | null = null;
    private connectionString: string;
    private isConnected: boolean = false;
    
    private constructor(connectionString: string) {
        this.connectionString = connectionString;
    }
    
    static getInstance(connectionString?: string): DatabaseConnection {
        if (!DatabaseConnection.instance) {
            if (!connectionString) {
                throw new Error("Connection string required for first initialization");
            }
            DatabaseConnection.instance = new DatabaseConnection(connectionString);
        }
        return DatabaseConnection.instance;
    }
    
    connect(): void {
        if (this.isConnected) {
            console.log("Already connected");
            return;
        }
        console.log(`Connecting to: ${this.connectionString}`);
        this.isConnected = true;
    }
    
    disconnect(): void {
        if (!this.isConnected) {
            console.log("Not connected");
            return;
        }
        console.log("Disconnecting...");
        this.isConnected = false;
    }
    
    getStatus(): string {
        return this.isConnected ? "Connected" : "Disconnected";
    }
}

// Usage
const db1 = DatabaseConnection.getInstance("postgresql://localhost:5432/mydb");
db1.connect();
// Expected Output: Connecting to: postgresql://localhost:5432/mydb

const db2 = DatabaseConnection.getInstance();
console.log("Same instance:", db1 === db2);
// Expected Output: Same instance: true

console.log("Status:", db1.getStatus());
// Expected Output: Status: Connected

// ============================================
// EXAMPLE 2: Factory Pattern
// ============================================
// Real-world scenario: Creating different types of users

interface User {
    id: string;
    name: string;
    role: string;
    getPermissions(): string[];
}

class AdminUser implements User {
    id: string;
    name: string;
    role = "admin";
    
    constructor(id: string, name: string) {
        this.id = id;
        this.name = name;
    }
    
    getPermissions(): string[] {
        return ["read", "write", "delete", "manage_users"];
    }
}

class RegularUser implements User {
    id: string;
    name: string;
    role = "user";
    
    constructor(id: string, name: string) {
        this.id = id;
        this.name = name;
    }
    
    getPermissions(): string[] {
        return ["read", "write"];
    }
}

class GuestUser implements User {
    id: string;
    name: string;
    role = "guest";
    
    constructor(id: string, name: string) {
        this.id = id;
        this.name = name;
    }
    
    getPermissions(): string[] {
        return ["read"];
    }
}

type UserType = "admin" | "user" | "guest";

class UserFactory {
    static create(type: UserType, id: string, name: string): User {
        switch (type) {
            case "admin":
                return new AdminUser(id, name);
            case "user":
                return new RegularUser(id, name);
            case "guest":
                return new GuestUser(id, name);
            default:
                throw new Error(`Unknown user type: ${type}`);
        }
    }
}

// Usage
const admin = UserFactory.create("admin", "1", "Admin User");
console.log(`\n${admin.name} (${admin.role}):`, admin.getPermissions());
// Expected Output: Admin User (admin): [ 'read', 'write', 'delete', 'manage_users' ]

const user = UserFactory.create("user", "2", "Regular User");
console.log(`${user.name} (${user.role}):`, user.getPermissions());
// Expected Output: Regular User (user): [ 'read', 'write' ]

const guest = UserFactory.create("guest", "3", "Guest User");
console.log(`${guest.name} (${guest.role}):`, guest.getPermissions());
// Expected Output: Guest User (guest): [ 'read' ]

// ============================================
// EXAMPLE 3: Observer Pattern
// ============================================
// Real-world scenario: Event system

type Observer<T> = (data: T) => void;

class Observable<T> {
    private observers: Set<Observer<T>> = new Set();
    
    subscribe(observer: Observer<T>): () => void {
        this.observers.add(observer);
        return () => this.observers.delete(observer);
    }
    
    notify(data: T): void {
        this.observers.forEach(observer => observer(data));
    }
    
    unsubscribe(observer: Observer<T>): void {
        this.observers.delete(observer);
    }
    
    clear(): void {
        this.observers.clear();
    }
}

// Usage
interface OrderEvent {
    orderId: string;
    status: string;
    total: number;
}

const orderObservable = new Observable<OrderEvent>();

const unsubscribe1 = orderObservable.subscribe((event) => {
    console.log(`[Observer 1] Order ${event.orderId} status: ${event.status}`);
});

orderObservable.subscribe((event) => {
    console.log(`[Observer 2] Order total: $${event.total}`);
});

orderObservable.notify({
    orderId: "ORD-001",
    status: "processing",
    total: 299.99
});
// Expected Output:
// [Observer 1] Order ORD-001 status: processing
// [Observer 2] Order total: $299.99

unsubscribe1();

orderObservable.notify({
    orderId: "ORD-002",
    status: "completed",
    total: 199.99
});
// Expected Output:
// [Observer 2] Order total: $199.99
