/**
 * ============================================
 * CONCEPT: Classes in TypeScript
 * ============================================
 * 
 * TypeScript classes provide:
 * - Access modifiers (public, private, protected)
 * - Readonly properties
 * - Static members
 * - Abstract classes
 * - Getters and setters
 * - Constructor parameter properties
 * 
 * WHY IT MATTERS:
 * - Object-oriented programming
 * - Encapsulation
 * - Code organization
 * - Reusability
 * 
 * REAL-WORLD USAGE:
 * - Domain models
 * - Service classes
 * - Controllers
 * - Data access layers
 */

// ============================================
// EXAMPLE 1: Banking System with Classes
// ============================================
// Real-world scenario: Bank account management system

abstract class Account {
    protected readonly accountNumber: string;
    protected balance: number;
    protected owner: string;
    protected transactions: Transaction[] = [];
    
    constructor(accountNumber: string, owner: string, initialBalance: number = 0) {
        this.accountNumber = accountNumber;
        this.owner = owner;
        this.balance = initialBalance;
    }
    
    // Public getters
    getAccountNumber(): string {
        return this.accountNumber;
    }
    
    getBalance(): number {
        return this.balance;
    }
    
    getOwner(): string {
        return this.owner;
    }
    
    getTransactions(): readonly Transaction[] {
        return this.transactions;
    }
    
    // Protected method (only accessible within class and subclasses)
    protected addTransaction(transaction: Transaction): void {
        this.transactions.push(transaction);
        this.balance += transaction.amount;
    }
    
    // Abstract method (must be implemented by subclasses)
    abstract withdraw(amount: number): boolean;
    abstract deposit(amount: number): boolean;
    abstract getAccountType(): string;
}

interface Transaction {
    id: string;
    type: "deposit" | "withdrawal" | "transfer";
    amount: number;
    timestamp: Date;
    description: string;
}

class CheckingAccount extends Account {
    private overdraftLimit: number;
    
    constructor(
        accountNumber: string,
        owner: string,
        initialBalance: number = 0,
        overdraftLimit: number = 500
    ) {
        super(accountNumber, owner, initialBalance);
        this.overdraftLimit = overdraftLimit;
    }
    
    deposit(amount: number): boolean {
        if (amount <= 0) {
            console.log("Deposit amount must be positive");
            return false;
        }
        
        const transaction: Transaction = {
            id: `TXN-${Date.now()}`,
            type: "deposit",
            amount,
            timestamp: new Date(),
            description: `Deposit of $${amount.toFixed(2)}`
        };
        
        this.addTransaction(transaction);
        console.log(`Deposited $${amount.toFixed(2)}. New balance: $${this.balance.toFixed(2)}`);
        return true;
    }
    
    withdraw(amount: number): boolean {
        if (amount <= 0) {
            console.log("Withdrawal amount must be positive");
            return false;
        }
        
        const availableBalance = this.balance + this.overdraftLimit;
        if (amount > availableBalance) {
            console.log(`Insufficient funds. Available: $${availableBalance.toFixed(2)}`);
            return false;
        }
        
        const transaction: Transaction = {
            id: `TXN-${Date.now()}`,
            type: "withdrawal",
            amount: -amount,
            timestamp: new Date(),
            description: `Withdrawal of $${amount.toFixed(2)}`
        };
        
        this.addTransaction(transaction);
        console.log(`Withdrew $${amount.toFixed(2)}. New balance: $${this.balance.toFixed(2)}`);
        return true;
    }
    
    getAccountType(): string {
        return "Checking";
    }
    
    getOverdraftLimit(): number {
        return this.overdraftLimit;
    }
}

class SavingsAccount extends Account {
    private interestRate: number;
    private minimumBalance: number;
    
    constructor(
        accountNumber: string,
        owner: string,
        initialBalance: number = 0,
        interestRate: number = 0.02,
        minimumBalance: number = 100
    ) {
        super(accountNumber, owner, initialBalance);
        this.interestRate = interestRate;
        this.minimumBalance = minimumBalance;
    }
    
    deposit(amount: number): boolean {
        if (amount <= 0) {
            console.log("Deposit amount must be positive");
            return false;
        }
        
        const transaction: Transaction = {
            id: `TXN-${Date.now()}`,
            type: "deposit",
            amount,
            timestamp: new Date(),
            description: `Deposit of $${amount.toFixed(2)}`
        };
        
        this.addTransaction(transaction);
        console.log(`Deposited $${amount.toFixed(2)}. New balance: $${this.balance.toFixed(2)}`);
        return true;
    }
    
    withdraw(amount: number): boolean {
        if (amount <= 0) {
            console.log("Withdrawal amount must be positive");
            return false;
        }
        
        const newBalance = this.balance - amount;
        if (newBalance < this.minimumBalance) {
            console.log(`Cannot withdraw. Minimum balance of $${this.minimumBalance.toFixed(2)} must be maintained`);
            return false;
        }
        
        const transaction: Transaction = {
            id: `TXN-${Date.now()}`,
            type: "withdrawal",
            amount: -amount,
            timestamp: new Date(),
            description: `Withdrawal of $${amount.toFixed(2)}`
        };
        
        this.addTransaction(transaction);
        console.log(`Withdrew $${amount.toFixed(2)}. New balance: $${this.balance.toFixed(2)}`);
        return true;
    }
    
    calculateInterest(): number {
        return this.balance * this.interestRate;
    }
    
    applyInterest(): void {
        const interest = this.calculateInterest();
        this.deposit(interest);
        console.log(`Interest of $${interest.toFixed(2)} applied`);
    }
    
    getAccountType(): string {
        return "Savings";
    }
    
    getInterestRate(): number {
        return this.interestRate;
    }
}

// Usage
console.log("=== Checking Account ===");
const checking = new CheckingAccount("CHK-001", "John Doe", 1000, 500);
console.log(`Account: ${checking.getAccountType()}`);
console.log(`Owner: ${checking.getOwner()}`);
console.log(`Balance: $${checking.getBalance().toFixed(2)}`);
// Expected Output:
// === Checking Account ===
// Account: Checking
// Owner: John Doe
// Balance: $1000.00

checking.deposit(500);
// Expected Output: Deposited $500.00. New balance: $1500.00

checking.withdraw(200);
// Expected Output: Withdrew $200.00. New balance: $1300.00

checking.withdraw(2000); // Within overdraft limit
// Expected Output: Withdrew $2000.00. New balance: $-700.00

console.log("\n=== Savings Account ===");
const savings = new SavingsAccount("SAV-001", "Jane Smith", 500, 0.02, 100);
console.log(`Account: ${savings.getAccountType()}`);
console.log(`Owner: ${savings.getOwner()}`);
console.log(`Balance: $${savings.getBalance().toFixed(2)}`);
// Expected Output:
// === Savings Account ===
// Account: Savings
// Owner: Jane Smith
// Balance: $500.00

savings.deposit(200);
// Expected Output: Deposited $200.00. New balance: $700.00

savings.withdraw(650); // Would go below minimum balance
// Expected Output: Cannot withdraw. Minimum balance of $100.00 must be maintained

savings.applyInterest();
// Expected Output: Deposited $14.00. New balance: $714.00
// Interest of $14.00 applied
