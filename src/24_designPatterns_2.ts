/**
 * ============================================
 * CONCEPT: More Design Patterns
 * ============================================
 * 
 * Additional design patterns:
 * - Strategy Pattern
 * - Builder Pattern
 * - Adapter Pattern
 * - Decorator Pattern
 * 
 * WHY IT MATTERS:
 * - Flexible code
 * - Better architecture
 * - Code reusability
 * - Maintainability
 * 
 * REAL-WORLD USAGE:
 * - Payment processing
 * - Query builders
 * - API adapters
 * - Middleware
 */

// ============================================
// EXAMPLE 1: Strategy Pattern
// ============================================
// Real-world scenario: Payment processing

interface PaymentStrategy {
    pay(amount: number): Promise<{ success: boolean; transactionId: string }>;
}

class CreditCardStrategy implements PaymentStrategy {
    constructor(private cardNumber: string, private cvv: string) {}
    
    async pay(amount: number): Promise<{ success: boolean; transactionId: string }> {
        console.log(`Processing credit card payment of $${amount}`);
        // Simulate payment processing
        return {
            success: true,
            transactionId: `CC-${Date.now()}`
        };
    }
}

class PayPalStrategy implements PaymentStrategy {
    constructor(private email: string) {}
    
    async pay(amount: number): Promise<{ success: boolean; transactionId: string }> {
        console.log(`Processing PayPal payment of $${amount} for ${this.email}`);
        return {
            success: true,
            transactionId: `PP-${Date.now()}`
        };
    }
}

class BankTransferStrategy implements PaymentStrategy {
    constructor(private accountNumber: string) {}
    
    async pay(amount: number): Promise<{ success: boolean; transactionId: string }> {
        console.log(`Processing bank transfer of $${amount} from account ${this.accountNumber}`);
        return {
            success: true,
            transactionId: `BT-${Date.now()}`
        };
    }
}

class PaymentProcessor {
    private strategy: PaymentStrategy;
    
    setStrategy(strategy: PaymentStrategy): void {
        this.strategy = strategy;
    }
    
    async processPayment(amount: number): Promise<{ success: boolean; transactionId: string }> {
        if (!this.strategy) {
            throw new Error("Payment strategy not set");
        }
        return this.strategy.pay(amount);
    }
}

// Usage
const processor = new PaymentProcessor();

processor.setStrategy(new CreditCardStrategy("1234-5678-9012-3456", "123"));
await processor.processPayment(100);
// Expected Output: Processing credit card payment of $100

processor.setStrategy(new PayPalStrategy("user@example.com"));
await processor.processPayment(200);
// Expected Output: Processing PayPal payment of $200 for user@example.com

processor.setStrategy(new BankTransferStrategy("ACC-123456"));
await processor.processPayment(300);
// Expected Output: Processing bank transfer of $300 from account ACC-123456

// ============================================
// EXAMPLE 2: Builder Pattern
// ============================================
// Real-world scenario: Building complex objects

interface Email {
    to: string[];
    cc?: string[];
    bcc?: string[];
    subject: string;
    body: string;
    attachments?: string[];
    priority: "low" | "normal" | "high";
}

class EmailBuilder {
    private email: Partial<Email> = { priority: "normal" };
    
    to(recipients: string | string[]): this {
        this.email.to = Array.isArray(recipients) ? recipients : [recipients];
        return this;
    }
    
    cc(recipients: string | string[]): this {
        this.email.cc = Array.isArray(recipients) ? recipients : [recipients];
        return this;
    }
    
    bcc(recipients: string | string[]): this {
        this.email.bcc = Array.isArray(recipients) ? recipients : [recipients];
        return this;
    }
    
    subject(text: string): this {
        this.email.subject = text;
        return this;
    }
    
    body(text: string): this {
        this.email.body = text;
        return this;
    }
    
    attach(file: string): this {
        if (!this.email.attachments) {
            this.email.attachments = [];
        }
        this.email.attachments.push(file);
        return this;
    }
    
    priority(level: "low" | "normal" | "high"): this {
        this.email.priority = level;
        return this;
    }
    
    build(): Email {
        if (!this.email.to || !this.email.subject || !this.email.body) {
            throw new Error("Email must have to, subject, and body");
        }
        return this.email as Email;
    }
}

// Usage
const email = new EmailBuilder()
    .to("recipient@example.com")
    .cc("cc@example.com")
    .subject("Important Update")
    .body("This is an important message.")
    .attach("document.pdf")
    .priority("high")
    .build();

console.log("\nEmail built:", {
    to: email.to,
    subject: email.subject,
    priority: email.priority,
    attachments: email.attachments
});
// Expected Output: Email built: { to: [ 'recipient@example.com' ], subject: 'Important Update', priority: 'high', attachments: [ 'document.pdf' ] }

// ============================================
// EXAMPLE 3: Adapter Pattern
// ============================================
// Real-world scenario: Adapting third-party APIs

// Third-party library interface (what we have)
interface ThirdPartyLogger {
    logMessage(level: string, message: string): void;
}

class ThirdPartyLoggerImpl implements ThirdPartyLogger {
    logMessage(level: string, message: string): void {
        console.log(`[${level.toUpperCase()}] ${message}`);
    }
}

// Our application interface (what we want)
interface Logger {
    info(message: string): void;
    warn(message: string): void;
    error(message: string): void;
}

// Adapter to convert our interface to third-party interface
class LoggerAdapter implements Logger {
    constructor(private thirdPartyLogger: ThirdPartyLogger) {}
    
    info(message: string): void {
        this.thirdPartyLogger.logMessage("info", message);
    }
    
    warn(message: string): void {
        this.thirdPartyLogger.logMessage("warn", message);
    }
    
    error(message: string): void {
        this.thirdPartyLogger.logMessage("error", message);
    }
}

// Usage
const thirdPartyLogger = new ThirdPartyLoggerImpl();
const logger = new LoggerAdapter(thirdPartyLogger);

logger.info("Application started");
// Expected Output: [INFO] Application started

logger.warn("Low memory warning");
// Expected Output: [WARN] Low memory warning

logger.error("Failed to connect to database");
// Expected Output: [ERROR] Failed to connect to database

// ============================================
// BONUS: Repository Pattern
// ============================================

interface Repository<T> {
    findById(id: string): Promise<T | null>;
    findAll(): Promise<T[]>;
    create(entity: Omit<T, "id">): Promise<T>;
    update(id: string, entity: Partial<T>): Promise<T>;
    delete(id: string): Promise<boolean>;
}

class InMemoryRepository<T extends { id: string }> implements Repository<T> {
    private entities: Map<string, T> = new Map();
    
    async findById(id: string): Promise<T | null> {
        return this.entities.get(id) || null;
    }
    
    async findAll(): Promise<T[]> {
        return Array.from(this.entities.values());
    }
    
    async create(entity: Omit<T, "id">): Promise<T> {
        const id = `id-${Date.now()}`;
        const newEntity = { ...entity, id } as T;
        this.entities.set(id, newEntity);
        return newEntity;
    }
    
    async update(id: string, entity: Partial<T>): Promise<T> {
        const existing = await this.findById(id);
        if (!existing) {
            throw new Error("Entity not found");
        }
        const updated = { ...existing, ...entity } as T;
        this.entities.set(id, updated);
        return updated;
    }
    
    async delete(id: string): Promise<boolean> {
        return this.entities.delete(id);
    }
}

interface Product {
    id: string;
    name: string;
    price: number;
}

const productRepo = new InMemoryRepository<Product>();

const product = await productRepo.create({ name: "Laptop", price: 999 });
console.log("\nCreated product:", product);
// Expected Output: Created product: { id: 'id-1705324800000', name: 'Laptop', price: 999 }

const found = await productRepo.findById(product.id);
console.log("Found product:", found);
// Expected Output: Found product: { id: 'id-1705324800000', name: 'Laptop', price: 999 }
