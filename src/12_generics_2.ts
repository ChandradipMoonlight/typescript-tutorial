/**
 * ============================================
 * CONCEPT: Advanced Generics
 * ============================================
 * 
 * Advanced generic features:
 * - Generic constraints
 * - Multiple type parameters
 * - Conditional types
 * - Generic utility types
 * - Mapped types with generics
 * 
 * WHY IT MATTERS:
 * - More flexible type constraints
 * - Complex type relationships
 * - Better type inference
 * - Advanced patterns
 * 
 * REAL-WORLD USAGE:
 * - ORM libraries
 * - State management
 * - Form validation
 * - Type transformations
 */

// ============================================
// EXAMPLE 1: Generic Cache with Constraints
// ============================================
// Real-world scenario: Type-safe caching system

// Constraint: T must have a string id property
interface Cacheable {
    id: string;
}

// Generic cache with constraint
class Cache<T extends Cacheable> {
    private cache: Map<string, T> = new Map();
    private ttl: Map<string, number> = new Map();
    private defaultTTL: number;
    
    constructor(defaultTTL: number = 3600000) { // 1 hour default
        this.defaultTTL = defaultTTL;
    }
    
    set(item: T, customTTL?: number): void {
        const ttl = customTTL || this.defaultTTL;
        const expiry = Date.now() + ttl;
        
        this.cache.set(item.id, item);
        this.ttl.set(item.id, expiry);
        
        console.log(`Cached item: ${item.id} (expires in ${ttl}ms)`);
    }
    
    get(id: string): T | null {
        const item = this.cache.get(id);
        if (!item) {
            return null;
        }
        
        const expiry = this.ttl.get(id);
        if (expiry && Date.now() > expiry) {
            this.cache.delete(id);
            this.ttl.delete(id);
            console.log(`Cache expired for: ${id}`);
            return null;
        }
        
        return item;
    }
    
    has(id: string): boolean {
        return this.get(id) !== null;
    }
    
    clear(): void {
        this.cache.clear();
        this.ttl.clear();
        console.log("Cache cleared");
    }
    
    getAll(): T[] {
        return Array.from(this.cache.values());
    }
}

// Usage
interface CachedUser extends Cacheable {
    name: string;
    email: string;
}

interface CachedProduct extends Cacheable {
    name: string;
    price: number;
}

const userCache = new Cache<CachedUser>(60000); // 1 minute TTL

userCache.set({
    id: "user-1",
    name: "John Doe",
    email: "john@example.com"
});

const cachedUser = userCache.get("user-1");
console.log(`Cached user: ${cachedUser?.name}`);
// Expected Output: Cached item: user-1 (expires in 60000ms)
// Expected Output: Cached user: John Doe

// ============================================
// EXAMPLE 2: Generic Builder Pattern with Multiple Type Parameters
// ============================================
// Real-world scenario: Fluent API builder

interface Builder<T, R> {
    build(): R;
    reset(): Builder<T, R>;
}

// Generic query builder
class QueryBuilder<T extends Record<string, any>> implements Builder<T, string> {
    private table: string;
    private conditions: Array<{ field: keyof T; operator: string; value: any }> = [];
    private limitValue?: number;
    private orderBy?: { field: keyof T; direction: "ASC" | "DESC" };
    
    constructor(table: string) {
        this.table = table;
    }
    
    where(field: keyof T, operator: string, value: any): this {
        this.conditions.push({ field, operator, value });
        return this;
    }
    
    limit(count: number): this {
        this.limitValue = count;
        return this;
    }
    
    orderByField(field: keyof T, direction: "ASC" | "DESC" = "ASC"): this {
        this.orderBy = { field, direction };
        return this;
    }
    
    build(): string {
        let query = `SELECT * FROM ${this.table}`;
        
        if (this.conditions.length > 0) {
            const conditions = this.conditions
                .map(c => `${String(c.field)} ${c.operator} ${c.value}`)
                .join(" AND ");
            query += ` WHERE ${conditions}`;
        }
        
        if (this.orderBy) {
            query += ` ORDER BY ${String(this.orderBy.field)} ${this.orderBy.direction}`;
        }
        
        if (this.limitValue) {
            query += ` LIMIT ${this.limitValue}`;
        }
        
        return query;
    }
    
    reset(): QueryBuilder<T, string> {
        this.conditions = [];
        this.limitValue = undefined;
        this.orderBy = undefined;
        return this;
    }
}

// Usage
interface User {
    id: number;
    name: string;
    email: string;
    age: number;
}

const userQuery = new QueryBuilder<User>("users");
const query = userQuery
    .where("age", ">", 18)
    .where("email", "LIKE", "%@example.com")
    .orderByField("name", "ASC")
    .limit(10)
    .build();

console.log("Generated Query:");
console.log(query);
// Expected Output:
// Generated Query:
// SELECT * FROM users WHERE age > 18 AND email LIKE %@example.com ORDER BY name ASC LIMIT 10

// ============================================
// BONUS: Generic Utility Functions
// ============================================

// Generic function with multiple constraints
function mergeObjects<T extends object, U extends object>(obj1: T, obj2: U): T & U {
    return { ...obj1, ...obj2 };
}

const user = { name: "John", age: 30 };
const address = { city: "NYC", country: "USA" };
const merged = mergeObjects(user, address);
console.log("\nMerged objects:", merged);
// Expected Output: Merged objects: { name: 'John', age: 30, city: 'NYC', country: 'USA' }

// Generic function that extracts keys
function getKeys<T extends object>(obj: T): Array<keyof T> {
    return Object.keys(obj) as Array<keyof T>;
}

const keys = getKeys({ id: 1, name: "Test", active: true });
console.log("Keys:", keys);
// Expected Output: Keys: [ 'id', 'name', 'active' ]

// Generic async function
async function fetchData<T>(url: string): Promise<T> {
    // Simulate API call
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({} as T);
        }, 100);
    });
}

// Generic class with static methods
class DataTransformer {
    static transform<T, R>(
        data: T[],
        transformer: (item: T) => R
    ): R[] {
        return data.map(transformer);
    }
    
    static groupBy<T, K extends keyof T>(
        data: T[],
        key: K
    ): Map<T[K], T[]> {
        const map = new Map<T[K], T[]>();
        data.forEach(item => {
            const groupKey = item[key];
            const group = map.get(groupKey) || [];
            group.push(item);
            map.set(groupKey, group);
        });
        return map;
    }
}

interface Product {
    id: string;
    name: string;
    category: string;
    price: number;
}

const products: Product[] = [
    { id: "1", name: "Laptop", category: "Electronics", price: 999 },
    { id: "2", name: "Mouse", category: "Accessories", price: 29 },
    { id: "3", name: "Keyboard", category: "Accessories", price: 79 }
];

// Transform products to names
const productNames = DataTransformer.transform(products, p => p.name);
console.log("\nProduct names:", productNames);
// Expected Output: Product names: [ 'Laptop', 'Mouse', 'Keyboard' ]

// Group by category
const grouped = DataTransformer.groupBy(products, "category");
console.log("\nGrouped by category:");
grouped.forEach((items, category) => {
    console.log(`  ${category}: ${items.map(i => i.name).join(", ")}`);
});
// Expected Output:
// Grouped by category:
//   Electronics: Laptop
//   Accessories: Mouse, Keyboard
