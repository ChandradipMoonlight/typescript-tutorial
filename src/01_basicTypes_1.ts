/**
 * ============================================
 * CONCEPT: Basic Types in TypeScript
 * ============================================
 * 
 * TypeScript provides several basic types that help us define the shape of our data.
 * These include: string, number, boolean, null, undefined, void, never, and object types.
 * 
 * WHY IT MATTERS:
 * - Type safety prevents runtime errors
 * - Better IDE autocomplete and IntelliSense
 * - Self-documenting code
 * - Easier refactoring
 * 
 * REAL-WORLD USAGE:
 * - API responses
 * - Form validation
 * - Database models
 * - Configuration objects
 */

// ============================================
// EXAMPLE 1: User Profile with Basic Types
// ============================================
// Real-world scenario: Creating a user profile system

interface UserProfile {
    id: number;
    username: string;
    email: string;
    age: number;
    isActive: boolean;
    balance: number;
    lastLogin: Date | null; // Can be null if user never logged in
    tags: string[]; // Array of strings
}

function createUserProfile(
    id: number,
    username: string,
    email: string,
    age: number
): UserProfile {
    return {
        id,
        username,
        email,
        age,
        isActive: true,
        balance: 0.0,
        lastLogin: null,
        tags: []
    };
}

function displayUserProfile(user: UserProfile): void {
    console.log("=== User Profile ===");
    console.log(`ID: ${user.id}`);
    console.log(`Username: ${user.username}`);
    console.log(`Email: ${user.email}`);
    console.log(`Age: ${user.age}`);
    console.log(`Active: ${user.isActive}`);
    console.log(`Balance: $${user.balance.toFixed(2)}`);
    console.log(`Last Login: ${user.lastLogin ? user.lastLogin.toISOString() : 'Never'}`);
    console.log(`Tags: ${user.tags.join(', ') || 'None'}`);
}

// Usage
const user1 = createUserProfile(1, "john_doe", "john@example.com", 28);
const user2 = createUserProfile(2, "jane_smith", "jane@example.com", 32);
user2.balance = 150.75;
user2.lastLogin = new Date();
user2.tags = ["premium", "developer"];

displayUserProfile(user1);
// Expected Output:
// === User Profile ===
// ID: 1
// Username: john_doe
// Email: john@example.com
// Age: 28
// Active: true
// Balance: $0.00
// Last Login: Never
// Tags: None

displayUserProfile(user2);
// Expected Output:
// === User Profile ===
// ID: 2
// Username: jane_smith
// Email: jane@example.com
// Age: 32
// Active: true
// Balance: $150.75
// Last Login: 2024-01-15T10:30:00.000Z (current date)
// Tags: premium, developer

// ============================================
// EXAMPLE 2: E-commerce Product Inventory
// ============================================
// Real-world scenario: Managing product inventory with type safety

type ProductStatus = "in_stock" | "out_of_stock" | "discontinued";
type Currency = "USD" | "EUR" | "GBP";

interface Product {
    sku: string; // Stock Keeping Unit
    name: string;
    description: string;
    price: number;
    currency: Currency;
    quantity: number;
    status: ProductStatus;
    inStock: boolean;
    ratings: number[]; // Array of ratings (1-5)
    metadata: Record<string, string | number | boolean>; // Flexible metadata object
}

function calculateAverageRating(ratings: number[]): number {
    if (ratings.length === 0) return 0;
    const sum = ratings.reduce((acc, rating) => acc + rating, 0);
    return sum / ratings.length;
}

function checkProductAvailability(product: Product): string {
    if (product.status === "discontinued") {
        return "Product is discontinued";
    }
    if (product.quantity === 0 || !product.inStock) {
        return "Product is out of stock";
    }
    return `Available: ${product.quantity} units in stock`;
}

function formatPrice(price: number, currency: Currency): string {
    const symbols: Record<Currency, string> = {
        USD: "$",
        EUR: "€",
        GBP: "£"
    };
    return `${symbols[currency]}${price.toFixed(2)}`;
}

// Usage
const laptop: Product = {
    sku: "LAP-001",
    name: "MacBook Pro 16\"",
    description: "High-performance laptop for developers",
    price: 2499.99,
    currency: "USD",
    quantity: 15,
    status: "in_stock",
    inStock: true,
    ratings: [5, 4, 5, 5, 4],
    metadata: {
        brand: "Apple",
        model: "M3 Pro",
        year: 2024,
        warranty: true
    }
};

const phone: Product = {
    sku: "PHN-002",
    name: "iPhone 15 Pro",
    description: "Latest flagship smartphone",
    price: 999.00,
    currency: "USD",
    quantity: 0,
    status: "out_of_stock",
    inStock: false,
    ratings: [5, 5, 4, 5],
    metadata: {
        brand: "Apple",
        storage: 256,
        color: "Titanium"
    }
};

console.log("\n=== Product Inventory ===");
console.log(`Product: ${laptop.name}`);
console.log(`Price: ${formatPrice(laptop.price, laptop.currency)}`);
console.log(`Average Rating: ${calculateAverageRating(laptop.ratings).toFixed(1)}/5`);
console.log(checkProductAvailability(laptop));
// Expected Output:
// === Product Inventory ===
// Product: MacBook Pro 16"
// Price: $2499.99
// Average Rating: 4.6/5
// Available: 15 units in stock

console.log(`\nProduct: ${phone.name}`);
console.log(`Price: ${formatPrice(phone.price, phone.currency)}`);
console.log(`Average Rating: ${calculateAverageRating(phone.ratings).toFixed(1)}/5`);
console.log(checkProductAvailability(phone));
// Expected Output:
// Product: iPhone 15 Pro
// Price: $999.00
// Average Rating: 4.8/5
// Product is out of stock
