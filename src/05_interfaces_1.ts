/**
 * ============================================
 * CONCEPT: Interfaces in TypeScript
 * ============================================
 * 
 * Interfaces define the shape of objects. They are contracts that
 * objects must follow. Interfaces can be extended, merged, and
 * used for type checking.
 * 
 * WHY IT MATTERS:
 * - Defines contracts for objects
 * - Enables code reusability
 * - Better IDE support
 * - Self-documenting code
 * 
 * REAL-WORLD USAGE:
 * - API contracts
 * - Component props (React)
 * - Database models
 * - Configuration objects
 */

// ============================================
// EXAMPLE 1: E-commerce System with Interfaces
// ============================================
// Real-world scenario: Building a complete e-commerce system

interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    inStock: boolean;
}

interface CartItem {
    product: Product;
    quantity: number;
}

interface ShoppingCart {
    items: CartItem[];
    userId: string;
    createdAt: Date;
}

interface User {
    id: string;
    email: string;
    name: string;
    address?: Address; // Optional property
}

interface Address {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}

interface Order {
    id: string;
    userId: string;
    items: CartItem[];
    total: number;
    status: OrderStatus;
    shippingAddress: Address;
    createdAt: Date;
}

type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

// Interface extension (inheritance)
interface PremiumUser extends User {
    membershipLevel: "gold" | "platinum" | "diamond";
    discountPercentage: number;
    freeShipping: boolean;
}

// Function using interfaces
function calculateCartTotal(cart: ShoppingCart): number {
    return cart.items.reduce(
        (total, item) => total + item.product.price * item.quantity,
        0
    );
}

function applyDiscount(total: number, user: PremiumUser): number {
    const discountAmount = total * (user.discountPercentage / 100);
    return total - discountAmount;
}

function createOrder(
    cart: ShoppingCart,
    user: User | PremiumUser,
    shippingAddress: Address
): Order {
    let total = calculateCartTotal(cart);
    
    // Apply premium user discount
    if ("membershipLevel" in user) {
        total = applyDiscount(total, user);
    }
    
    return {
        id: `ORD-${Date.now()}`,
        userId: user.id,
        items: cart.items,
        total: Math.round(total * 100) / 100,
        status: "pending",
        shippingAddress,
        createdAt: new Date()
    };
}

// Usage
const product1: Product = {
    id: "PROD-001",
    name: "Wireless Headphones",
    description: "High-quality wireless headphones",
    price: 199.99,
    category: "Electronics",
    inStock: true
};

const product2: Product = {
    id: "PROD-002",
    name: "Laptop Stand",
    description: "Ergonomic laptop stand",
    price: 49.99,
    category: "Accessories",
    inStock: true
};

const cart: ShoppingCart = {
    items: [
        { product: product1, quantity: 1 },
        { product: product2, quantity: 2 }
    ],
    userId: "USER-001",
    createdAt: new Date()
};

const regularUser: User = {
    id: "USER-001",
    email: "john@example.com",
    name: "John Doe",
    address: {
        street: "123 Main St",
        city: "San Francisco",
        state: "CA",
        zipCode: "94102",
        country: "USA"
    }
};

const premiumUser: PremiumUser = {
    id: "USER-002",
    email: "jane@example.com",
    name: "Jane Smith",
    membershipLevel: "platinum",
    discountPercentage: 15,
    freeShipping: true,
    address: {
        street: "456 Oak Ave",
        city: "New York",
        state: "NY",
        zipCode: "10001",
        country: "USA"
    }
};

// Create order for regular user
const order1 = createOrder(cart, regularUser, regularUser.address!);
console.log("=== Regular User Order ===");
console.log(`Order ID: ${order1.id}`);
console.log(`Total: $${order1.total.toFixed(2)}`);
console.log(`Status: ${order1.status}`);
// Expected Output:
// === Regular User Order ===
// Order ID: ORD-1705324800000
// Total: $299.97
// Status: pending

// Create order for premium user (with discount)
const order2 = createOrder(cart, premiumUser, premiumUser.address!);
console.log("\n=== Premium User Order ===");
console.log(`Order ID: ${order2.id}`);
console.log(`Total: $${order2.total.toFixed(2)} (15% discount applied)`);
console.log(`Status: ${order2.status}`);
// Expected Output:
// === Premium User Order ===
// Order ID: ORD-1705324800001
// Total: $254.97 (15% discount applied)
// Status: pending

// ============================================
// EXAMPLE 2: API Client with Interface Contracts
// ============================================
// Real-world scenario: Type-safe API client

interface ApiResponse<T> {
    success: boolean;
    data: T | null;
    error: string | null;
    timestamp: Date;
}

interface PaginatedResponse<T> {
    data: T[];
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
}

interface BlogPost {
    id: number;
    title: string;
    content: string;
    author: string;
    publishedAt: Date;
    tags: string[];
}

// Interface for API client methods
interface ApiClient {
    get<T>(endpoint: string): Promise<ApiResponse<T>>;
    post<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>>;
    getPaginated<T>(endpoint: string, page: number, pageSize: number): Promise<ApiResponse<PaginatedResponse<T>>>;
}

// Implementation of the interface
class HttpClient implements ApiClient {
    private baseUrl: string;
    
    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }
    
    async get<T>(endpoint: string): Promise<ApiResponse<T>> {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    data: { id: 1, title: "Example Post" } as T,
                    error: null,
                    timestamp: new Date()
                });
            }, 100);
        });
    }
    
    async post<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>> {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    data: data as T,
                    error: null,
                    timestamp: new Date()
                });
            }, 100);
        });
    }
    
    async getPaginated<T>(
        endpoint: string,
        page: number,
        pageSize: number
    ): Promise<ApiResponse<PaginatedResponse<T>>> {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    data: {
                        data: [] as T[],
                        page,
                        pageSize,
                        total: 0,
                        totalPages: 0
                    },
                    error: null,
                    timestamp: new Date()
                });
            }, 100);
        });
    }
}

// Usage
const apiClient: ApiClient = new HttpClient("https://api.example.com");

// Get single blog post
apiClient.get<BlogPost>("/posts/1").then(response => {
    if (response.success && response.data) {
        console.log(`Post: ${response.data.title}`);
        // Expected Output: Post: Example Post
    }
});

// Get paginated posts
apiClient.getPaginated<BlogPost>("/posts", 1, 10).then(response => {
    if (response.success && response.data) {
        console.log(`Page ${response.data.page} of ${response.data.totalPages}`);
        // Expected Output: Page 1 of 0
    }
});

// Create new post
const newPost: Omit<BlogPost, "id" | "publishedAt"> = {
    title: "New Post",
    content: "This is a new post",
    author: "John Doe",
    tags: ["typescript", "tutorial"]
};

apiClient.post<BlogPost>("/posts", newPost).then(response => {
    if (response.success && response.data) {
        console.log(`Created post: ${response.data.title}`);
        // Expected Output: Created post: New Post
    }
});
