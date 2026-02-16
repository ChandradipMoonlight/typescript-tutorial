/**
 * ============================================
 * CONCEPT: Generics in TypeScript
 * ============================================
 * 
 * Generics allow you to create reusable components that work with
 * multiple types while maintaining type safety.
 * 
 * WHY IT MATTERS:
 * - Code reusability
 * - Type safety
 * - Better performance (no runtime overhead)
 * - Flexible APIs
 * 
 * REAL-WORLD USAGE:
 * - Data structures (arrays, maps, sets)
 * - API clients
 * - State management
 * - Utility functions
 */

// ============================================
// EXAMPLE 1: Generic Data Repository Pattern
// ============================================
// Real-world scenario: Type-safe database repository

interface Identifiable {
    id: string;
}

interface User extends Identifiable {
    name: string;
    email: string;
    age: number;
}

interface Product extends Identifiable {
    name: string;
    price: number;
    category: string;
}

// Generic repository interface
interface Repository<T extends Identifiable> {
    findById(id: string): T | null;
    findAll(): T[];
    create(entity: Omit<T, "id">): T;
    update(id: string, entity: Partial<T>): T;
    delete(id: string): boolean;
    findBy(predicate: (entity: T) => boolean): T[];
}

// Generic repository implementation
class InMemoryRepository<T extends Identifiable> implements Repository<T> {
    private entities: Map<string, T> = new Map();
    private idGenerator: () => string;
    
    constructor(idGenerator?: () => string) {
        this.idGenerator = idGenerator || (() => `ID-${Date.now()}-${Math.random()}`);
    }
    
    findById(id: string): T | null {
        return this.entities.get(id) || null;
    }
    
    findAll(): T[] {
        return Array.from(this.entities.values());
    }
    
    create(entity: Omit<T, "id">): T {
        const id = this.idGenerator();
        const newEntity = { ...entity, id } as T;
        this.entities.set(id, newEntity);
        console.log(`Created ${this.getEntityName()} with ID: ${id}`);
        return newEntity;
    }
    
    update(id: string, entity: Partial<T>): T {
        const existing = this.findById(id);
        if (!existing) {
            throw new Error(`${this.getEntityName()} with ID ${id} not found`);
        }
        const updated = { ...existing, ...entity } as T;
        this.entities.set(id, updated);
        console.log(`Updated ${this.getEntityName()} with ID: ${id}`);
        return updated;
    }
    
    delete(id: string): boolean {
        const deleted = this.entities.delete(id);
        if (deleted) {
            console.log(`Deleted ${this.getEntityName()} with ID: ${id}`);
        }
        return deleted;
    }
    
    findBy(predicate: (entity: T) => boolean): T[] {
        return this.findAll().filter(predicate);
    }
    
    private getEntityName(): string {
        return "Entity";
    }
}

// Usage
const userRepository = new InMemoryRepository<User>();

const user1 = userRepository.create({
    name: "John Doe",
    email: "john@example.com",
    age: 30
});
// Expected Output: Created Entity with ID: ID-1705324800000-0.123

const user2 = userRepository.create({
    name: "Jane Smith",
    email: "jane@example.com",
    age: 25
});

console.log(`Total users: ${userRepository.findAll().length}`);
// Expected Output: Total users: 2

const foundUser = userRepository.findById(user1.id);
console.log(`Found user: ${foundUser?.name}`);
// Expected Output: Found user: John Doe

const youngUsers = userRepository.findBy(user => user.age < 30);
console.log(`Young users: ${youngUsers.map(u => u.name).join(", ")}`);
// Expected Output: Young users: Jane Smith

// Product repository
const productRepository = new InMemoryRepository<Product>();

const product1 = productRepository.create({
    name: "Laptop",
    price: 999.99,
    category: "Electronics"
});

const product2 = productRepository.create({
    name: "Mouse",
    price: 29.99,
    category: "Accessories"
});

const expensiveProducts = productRepository.findBy(p => p.price > 100);
console.log(`Expensive products: ${expensiveProducts.map(p => p.name).join(", ")}`);
// Expected Output: Expensive products: Laptop

// ============================================
// EXAMPLE 2: Generic API Client
// ============================================
// Real-world scenario: Type-safe HTTP client

interface ApiResponse<T> {
    data: T;
    status: number;
    message: string;
}

interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

// Generic API client
class ApiClient {
    private baseUrl: string;
    
    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }
    
    // Generic GET request
    async get<T>(endpoint: string): Promise<ApiResponse<T>> {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    data: {} as T,
                    status: 200,
                    message: "Success"
                });
            }, 100);
        });
    }
    
    // Generic POST request
    async post<TRequest, TResponse>(
        endpoint: string,
        data: TRequest
    ): Promise<ApiResponse<TResponse>> {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    data: data as unknown as TResponse,
                    status: 201,
                    message: "Created"
                });
            }, 100);
        });
    }
    
    // Generic paginated GET
    async getPaginated<T>(
        endpoint: string,
        page: number = 1,
        pageSize: number = 10
    ): Promise<ApiResponse<PaginatedResponse<T>>> {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    data: {
                        items: [] as T[],
                        total: 0,
                        page,
                        pageSize,
                        totalPages: 0
                    },
                    status: 200,
                    message: "Success"
                });
            }, 100);
        });
    }
}

// Usage
const apiClient = new ApiClient("https://api.example.com");

// Get user with type safety
interface UserResponse {
    id: number;
    name: string;
    email: string;
}

apiClient.get<UserResponse>("/users/1").then(response => {
    console.log(`User: ${response.data.name}`);
    // TypeScript knows response.data is UserResponse
    // console.log(response.data.invalidProperty); // Error!
});

// Create product with type safety
interface CreateProductRequest {
    name: string;
    price: number;
    category: string;
}

interface ProductResponse {
    id: number;
    name: string;
    price: number;
    category: string;
    createdAt: Date;
}

apiClient.post<CreateProductRequest, ProductResponse>("/products", {
    name: "New Product",
    price: 99.99,
    category: "Electronics"
}).then(response => {
    console.log(`Created product: ${response.data.name}`);
    // TypeScript knows response.data is ProductResponse
});

// Get paginated data
apiClient.getPaginated<UserResponse>("/users", 1, 10).then(response => {
    console.log(`Page ${response.data.page} of ${response.data.totalPages}`);
    // TypeScript knows response.data.items is UserResponse[]
});
