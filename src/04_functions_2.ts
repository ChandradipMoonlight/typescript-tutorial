/**
 * ============================================
 * CONCEPT: Function Overloads and Advanced Function Types
 * ============================================
 * 
 * Function overloads allow a function to have multiple signatures.
 * This is useful when a function can accept different parameter types
 * and return different types based on the input.
 * 
 * WHY IT MATTERS:
 * - Type-safe polymorphic functions
 * - Better API design
 * - Precise return types based on inputs
 * - Better developer experience
 * 
 * REAL-WORLD USAGE:
 * - API clients
 * - Database queries
 * - Event handlers
 * - Utility libraries
 */

// ============================================
// EXAMPLE 1: Database Query Builder with Overloads
// ============================================
// Real-world scenario: Type-safe database query methods

interface User {
    id: number;
    name: string;
    email: string;
    age: number;
}

interface Post {
    id: number;
    title: string;
    content: string;
    authorId: number;
}

// Function overloads - multiple signatures
function findById(id: number): User | null;
function findById(id: number, model: "user"): User | null;
function findById(id: number, model: "post"): Post | null;
function findById(id: number, model: "user" | "post" = "user"): User | Post | null {
    // Simulate database lookup
    if (model === "user") {
        // In real app, this would query the database
        if (id === 1) {
            return { id: 1, name: "John Doe", email: "john@example.com", age: 30 } as User;
        }
        return null;
    } else {
        if (id === 1) {
            return { id: 1, title: "Hello World", content: "First post", authorId: 1 } as Post;
        }
        return null;
    }
}

// Usage with type inference
const user = findById(1, "user");
if (user) {
    console.log(`Found user: ${user.name}`); // TypeScript knows user is User type
    // Expected Output: Found user: John Doe
}

const post = findById(1, "post");
if (post) {
    console.log(`Found post: ${post.title}`); // TypeScript knows post is Post type
    // Expected Output: Found post: Hello World
}

// ============================================
// EXAMPLE 2: API Request Handler with Overloads
// ============================================
// Real-world scenario: RESTful API client with type safety

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

// Overloads for different HTTP methods
function apiRequest(url: string, method: "GET"): Promise<unknown>;
function apiRequest<T>(url: string, method: "GET"): Promise<T>;
function apiRequest<T>(url: string, method: "POST", data: T): Promise<T>;
function apiRequest<T>(url: string, method: "PUT", data: T): Promise<T>;
function apiRequest(url: string, method: "DELETE"): Promise<void>;
function apiRequest<T>(
    url: string,
    method: HttpMethod,
    data?: T
): Promise<T | void> {
    // Simulate API call
    return new Promise((resolve) => {
        setTimeout(() => {
            if (method === "GET") {
                resolve({ id: 1, name: "Example" } as T);
            } else if (method === "POST" || method === "PUT") {
                resolve(data as T);
            } else {
                resolve();
            }
        }, 100);
    });
}

// Usage
interface Product {
    id: number;
    name: string;
    price: number;
}

// GET request - TypeScript infers return type
apiRequest<Product>("/api/products/1", "GET").then(product => {
    console.log(`Product: ${product.name}`); // TypeScript knows product is Product
    // Expected Output: Product: Example
});

// POST request - TypeScript ensures data matches return type
apiRequest<Product>("/api/products", "POST", {
    id: 2,
    name: "New Product",
    price: 99.99
}).then(product => {
    console.log(`Created: ${product.name}`);
    // Expected Output: Created: New Product
});

// DELETE request - TypeScript knows it returns void
apiRequest("/api/products/1", "DELETE").then(() => {
    console.log("Product deleted");
    // Expected Output: Product deleted
});

// ============================================
// BONUS: Generic Functions and Type Constraints
// ============================================

// Generic function with constraint
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
    return obj[key];
}

interface Person {
    name: string;
    age: number;
    email: string;
}

const person: Person = {
    name: "Alice",
    age: 25,
    email: "alice@example.com"
};

const name = getProperty(person, "name"); // Type: string
const age = getProperty(person, "age"); // Type: number
// const invalid = getProperty(person, "invalid"); // Error: Argument of type '"invalid"' is not assignable

console.log(`Name: ${name}, Age: ${age}`);
// Expected Output: Name: Alice, Age: 25

// Generic function for array operations
function filterArray<T>(
    array: T[],
    predicate: (item: T) => boolean
): T[] {
    return array.filter(predicate);
}

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const evenNumbers = filterArray(numbers, n => n % 2 === 0);
console.log(`Even numbers:`, evenNumbers);
// Expected Output: Even numbers: [2, 4, 6, 8, 10]

const users: Person[] = [
    { name: "Alice", age: 25, email: "alice@example.com" },
    { name: "Bob", age: 30, email: "bob@example.com" },
    { name: "Charlie", age: 20, email: "charlie@example.com" }
];

const adults = filterArray(users, user => user.age >= 25);
console.log(`Adults:`, adults.map(u => u.name));
// Expected Output: Adults: ['Alice', 'Bob']

// ============================================
// BONUS: Higher-Order Functions
// ============================================

// Function that returns a function (closure)
function createMultiplier(factor: number): (value: number) => number {
    return (value: number) => value * factor;
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

console.log(`Double of 5: ${double(5)}`); // Expected Output: Double of 5: 10
console.log(`Triple of 5: ${triple(5)}`); // Expected Output: Triple of 5: 15

// Function that takes a function as parameter
function processData<T, R>(
    data: T[],
    processor: (item: T) => R
): R[] {
    return data.map(processor);
}

const prices = [10, 20, 30];
const pricesWithTax = processData(prices, price => price * 1.08);
console.log(`Prices with tax:`, pricesWithTax);
// Expected Output: Prices with tax: [10.8, 21.6, 32.4]
