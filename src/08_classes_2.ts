/**
 * ============================================
 * CONCEPT: Advanced Class Features
 * ============================================
 * 
 * Advanced class features:
 * - Static members
 * - Getters and setters
 * - Constructor parameter properties
 * - Method overloading
 * - Private constructors (singleton pattern)
 * - Class decorators
 * 
 * WHY IT MATTERS:
 * - Design patterns
 * - Code organization
 * - Performance optimization
 * - API design
 * 
 * REAL-WORLD USAGE:
 * - Singleton services
 * - Factory patterns
 * - Service layers
 * - Repository patterns
 */

// ============================================
// EXAMPLE 1: Database Connection Pool (Singleton)
// ============================================
// Real-world scenario: Managing database connections efficiently

interface DatabaseConfig {
    host: string;
    port: number;
    database: string;
    username: string;
    password: string;
    maxConnections: number;
}

class DatabaseConnection {
    private static instance: DatabaseConnection | null = null;
    private config: DatabaseConfig;
    private activeConnections: number = 0;
    private connectionPool: string[] = [];
    
    // Private constructor prevents direct instantiation
    private constructor(config: DatabaseConfig) {
        this.config = config;
        this.initializePool();
    }
    
    // Static method to get singleton instance
    static getInstance(config?: DatabaseConfig): DatabaseConnection {
        if (!DatabaseConnection.instance) {
            if (!config) {
                throw new Error("Database config required for first initialization");
            }
            DatabaseConnection.instance = new DatabaseConnection(config);
        }
        return DatabaseConnection.instance;
    }
    
    private initializePool(): void {
        for (let i = 0; i < this.config.maxConnections; i++) {
            this.connectionPool.push(`connection-${i}`);
        }
        console.log(`Initialized connection pool with ${this.config.maxConnections} connections`);
    }
    
    // Getter
    get activeConnectionCount(): number {
        return this.activeConnections;
    }
    
    // Getter
    get availableConnections(): number {
        return this.connectionPool.length;
    }
    
    // Getter
    get totalConnections(): number {
        return this.config.maxConnections;
    }
    
    acquireConnection(): string | null {
        if (this.connectionPool.length === 0) {
            console.log("No available connections in pool");
            return null;
        }
        
        const connection = this.connectionPool.pop()!;
        this.activeConnections++;
        console.log(`Acquired connection: ${connection}. Active: ${this.activeConnections}`);
        return connection;
    }
    
    releaseConnection(connection: string): void {
        this.connectionPool.push(connection);
        this.activeConnections--;
        console.log(`Released connection: ${connection}. Active: ${this.activeConnections}`);
    }
    
    // Static utility method
    static validateConfig(config: DatabaseConfig): boolean {
        return !!(
            config.host &&
            config.port > 0 &&
            config.database &&
            config.username &&
            config.password &&
            config.maxConnections > 0
        );
    }
}

// Usage
const dbConfig: DatabaseConfig = {
    host: "localhost",
    port: 5432,
    database: "mydb",
    username: "admin",
    password: "secret",
    maxConnections: 5
};

// Get singleton instance
const db1 = DatabaseConnection.getInstance(dbConfig);
// Expected Output: Initialized connection pool with 5 connections

// Try to get another instance (returns same instance)
const db2 = DatabaseConnection.getInstance();
console.log(`Same instance: ${db1 === db2}`);
// Expected Output: Same instance: true

// Use connection pool
const conn1 = db1.acquireConnection();
// Expected Output: Acquired connection: connection-4. Active: 1

const conn2 = db1.acquireConnection();
// Expected Output: Acquired connection: connection-3. Active: 2

console.log(`Available: ${db1.availableConnections}, Active: ${db1.activeConnectionCount}`);
// Expected Output: Available: 3, Active: 2

db1.releaseConnection(conn1!);
// Expected Output: Released connection: connection-4. Active: 1

// ============================================
// EXAMPLE 2: Product Service with Static Methods
// ============================================
// Real-world scenario: E-commerce product management

class Product {
    // Constructor parameter properties (shorthand)
    constructor(
        public readonly id: string,
        public name: string,
        public price: number,
        private stock: number = 0,
        public category: string = "general"
    ) {}
    
    // Getter
    get isInStock(): boolean {
        return this.stock > 0;
    }
    
    // Getter
    get stockLevel(): number {
        return this.stock;
    }
    
    // Setter
    set updateStock(quantity: number) {
        if (quantity < 0) {
            throw new Error("Stock quantity cannot be negative");
        }
        this.stock = quantity;
    }
    
    // Method overloading
    updatePrice(newPrice: number): void;
    updatePrice(percentage: number, isIncrease: boolean): void;
    updatePrice(priceOrPercentage: number, isIncrease?: boolean): void {
        if (isIncrease !== undefined) {
            // Percentage change
            const change = this.price * (priceOrPercentage / 100);
            this.price = isIncrease 
                ? this.price + change 
                : this.price - change;
        } else {
            // Direct price update
            if (priceOrPercentage < 0) {
                throw new Error("Price cannot be negative");
            }
            this.price = priceOrPercentage;
        }
    }
    
    // Static factory method
    static create(id: string, name: string, price: number): Product {
        return new Product(id, name, price);
    }
    
    // Static validation method
    static validate(product: Partial<Product>): boolean {
        return !!(
            product.id &&
            product.name &&
            product.price !== undefined &&
            product.price >= 0
        );
    }
    
    // Static comparison method
    static compareByPrice(a: Product, b: Product): number {
        return a.price - b.price;
    }
    
    toString(): string {
        return `${this.name} (${this.id}) - $${this.price.toFixed(2)} - Stock: ${this.stock}`;
    }
}

class ProductService {
    private products: Product[] = [];
    
    // Static instance counter
    private static instanceCount: number = 0;
    
    constructor() {
        ProductService.instanceCount++;
    }
    
    static getInstanceCount(): number {
        return ProductService.instanceCount;
    }
    
    addProduct(product: Product): void {
        if (!Product.validate(product)) {
            throw new Error("Invalid product data");
        }
        this.products.push(product);
        console.log(`Added product: ${product.name}`);
    }
    
    getProduct(id: string): Product | undefined {
        return this.products.find(p => p.id === id);
    }
    
    getAllProducts(): Product[] {
        return [...this.products]; // Return copy
    }
    
    getProductsByCategory(category: string): Product[] {
        return this.products.filter(p => p.category === category);
    }
    
    sortByPrice(): void {
        this.products.sort(Product.compareByPrice);
    }
}

// Usage
const productService = new ProductService();

const product1 = Product.create("PROD-001", "Laptop", 999.99);
product1.updateStock = 10;
product1.category = "Electronics";

const product2 = new Product("PROD-002", "Mouse", 29.99, 50, "Accessories");
const product3 = new Product("PROD-003", "Keyboard", 79.99, 25, "Accessories");

productService.addProduct(product1);
// Expected Output: Added product: Laptop

productService.addProduct(product2);
productService.addProduct(product3);

console.log(`\nProduct 1: ${product1.toString()}`);
// Expected Output: Product 1: Laptop (PROD-001) - $999.99 - Stock: 10

console.log(`Is in stock: ${product1.isInStock}`);
// Expected Output: Is in stock: true

// Update price using direct value
product1.updatePrice(1099.99);
console.log(`Updated price: $${product1.price.toFixed(2)}`);
// Expected Output: Updated price: $1099.99

// Update price using percentage increase
product1.updatePrice(10, true);
console.log(`Price after 10% increase: $${product1.price.toFixed(2)}`);
// Expected Output: Price after 10% increase: $1209.99

// Get products by category
const accessories = productService.getProductsByCategory("Accessories");
console.log(`\nAccessories (${accessories.length}):`);
accessories.forEach(p => console.log(`  - ${p.name}`));
// Expected Output:
// Accessories (2):
//   - Mouse
//   - Keyboard

// Sort by price
productService.sortByPrice();
const allProducts = productService.getAllProducts();
console.log("\nProducts sorted by price:");
allProducts.forEach(p => console.log(`  - ${p.name}: $${p.price.toFixed(2)}`));
// Expected Output:
// Products sorted by price:
//   - Mouse: $29.99
//   - Keyboard: $79.99
//   - Laptop: $1209.99

console.log(`\nProductService instances created: ${ProductService.getInstanceCount()}`);
// Expected Output: ProductService instances created: 1
