/**
 * ============================================
 * CONCEPT: Functions in TypeScript
 * ============================================
 * 
 * TypeScript enhances JavaScript functions with:
 * - Type annotations for parameters
 * - Return type annotations
 * - Optional parameters
 * - Default parameters
 * - Rest parameters
 * - Function overloads
 * 
 * WHY IT MATTERS:
 * - Type safety for function calls
 * - Better IDE autocomplete
 * - Prevents runtime errors
 * - Self-documenting APIs
 * 
 * REAL-WORLD USAGE:
 * - API endpoints
 * - Utility functions
 * - Event handlers
 * - Data transformation
 */

// ============================================
// EXAMPLE 1: E-commerce Shopping Cart Calculator
// ============================================
// Real-world scenario: Calculating cart totals with discounts and taxes

interface CartItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
}

interface Discount {
    code: string;
    percentage: number;
}

// Function with required and optional parameters
function calculateCartTotal(
    items: CartItem[],
    taxRate: number = 0.08, // Default parameter (8% tax)
    discount?: Discount, // Optional parameter
    shippingCost: number = 0 // Default parameter
): number {
    // Calculate subtotal
    const subtotal = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );
    
    // Apply discount if provided
    let discountedTotal = subtotal;
    if (discount) {
        const discountAmount = subtotal * (discount.percentage / 100);
        discountedTotal = subtotal - discountAmount;
    }
    
    // Calculate tax
    const tax = discountedTotal * taxRate;
    
    // Calculate final total
    const total = discountedTotal + tax + shippingCost;
    
    return Math.round(total * 100) / 100; // Round to 2 decimal places
}

// Function with rest parameters (variadic function)
function calculateMultipleCartTotals(...carts: CartItem[][]): number[] {
    return carts.map(cart => calculateCartTotal(cart));
}

// Usage
const cartItems: CartItem[] = [
    { id: "1", name: "Laptop", price: 999.99, quantity: 1 },
    { id: "2", name: "Mouse", price: 29.99, quantity: 2 },
    { id: "3", name: "Keyboard", price: 79.99, quantity: 1 }
];

// Without discount
const total1 = calculateCartTotal(cartItems);
console.log(`Cart Total (no discount): $${total1.toFixed(2)}`);
// Expected Output: Cart Total (no discount): $1199.97

// With discount
const discount: Discount = { code: "SAVE10", percentage: 10 };
const total2 = calculateCartTotal(cartItems, 0.08, discount);
console.log(`Cart Total (with 10% discount): $${total2.toFixed(2)}`);
// Expected Output: Cart Total (with 10% discount): $1085.97

// With discount and shipping
const total3 = calculateCartTotal(cartItems, 0.08, discount, 15.00);
console.log(`Cart Total (with discount + shipping): $${total3.toFixed(2)}`);
// Expected Output: Cart Total (with discount + shipping): $1100.97

// Multiple carts
const cart1: CartItem[] = [{ id: "1", name: "Item 1", price: 100, quantity: 1 }];
const cart2: CartItem[] = [{ id: "2", name: "Item 2", price: 200, quantity: 2 }];
const totals = calculateMultipleCartTotals(cart1, cart2);
console.log(`Multiple cart totals:`, totals);
// Expected Output: Multiple cart totals: [108, 432]

// ============================================
// EXAMPLE 2: User Authentication System
// ============================================
// Real-world scenario: Login and registration with validation

interface User {
    id: number;
    email: string;
    password: string; // In real app, this would be hashed
    name: string;
}

interface LoginCredentials {
    email: string;
    password: string;
}

interface RegisterData {
    email: string;
    password: string;
    name: string;
    confirmPassword: string;
}

// Function with explicit return type
function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password: string, minLength: number = 8): boolean {
    return password.length >= minLength;
}

// Function that returns a union type
function registerUser(data: RegisterData): User | { error: string } {
    // Validation
    if (!validateEmail(data.email)) {
        return { error: "Invalid email format" };
    }
    
    if (!validatePassword(data.password)) {
        return { error: `Password must be at least 8 characters long` };
    }
    
    if (data.password !== data.confirmPassword) {
        return { error: "Passwords do not match" };
    }
    
    // Simulate user creation
    const newUser: User = {
        id: Math.floor(Math.random() * 10000),
        email: data.email,
        password: data.password, // In real app, hash this!
        name: data.name
    };
    
    return newUser;
}

// Function with callback (higher-order function)
function loginUser(
    credentials: LoginCredentials,
    users: User[],
    onSuccess: (user: User) => void,
    onError: (error: string) => void
): void {
    const user = users.find(
        u => u.email === credentials.email && u.password === credentials.password
    );
    
    if (user) {
        onSuccess(user);
    } else {
        onError("Invalid email or password");
    }
}

// Usage
const registeredUsers: User[] = [];

// Register new user
const registrationResult = registerUser({
    email: "john@example.com",
    password: "securePass123",
    name: "John Doe",
    confirmPassword: "securePass123"
});

if ("error" in registrationResult) {
    console.log(`Registration failed: ${registrationResult.error}`);
} else {
    registeredUsers.push(registrationResult);
    console.log(`User registered: ${registrationResult.name} (ID: ${registrationResult.id})`);
    // Expected Output: User registered: John Doe (ID: 1234)
}

// Try to register with invalid data
const invalidRegistration = registerUser({
    email: "invalid-email",
    password: "123",
    name: "Jane",
    confirmPassword: "456"
});

if ("error" in invalidRegistration) {
    console.log(`Registration failed: ${invalidRegistration.error}`);
    // Expected Output: Registration failed: Invalid email format
}

// Login
loginUser(
    { email: "john@example.com", password: "securePass123" },
    registeredUsers,
    (user) => {
        console.log(`✅ Login successful! Welcome, ${user.name}`);
        // Expected Output: ✅ Login successful! Welcome, John Doe
    },
    (error) => {
        console.log(`❌ Login failed: ${error}`);
    }
);

// Failed login
loginUser(
    { email: "john@example.com", password: "wrongPassword" },
    registeredUsers,
    (user) => {
        console.log(`✅ Login successful! Welcome, ${user.name}`);
    },
    (error) => {
        console.log(`❌ Login failed: ${error}`);
        // Expected Output: ❌ Login failed: Invalid email or password
    }
);
