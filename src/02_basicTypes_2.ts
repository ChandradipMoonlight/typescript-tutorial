/**
 * ============================================
 * CONCEPT: Advanced Basic Types - null, undefined, void, never
 * ============================================
 * 
 * Understanding special types in TypeScript:
 * - null: Explicitly represents the absence of a value
 * - undefined: Variable declared but not assigned
 * - void: Function returns nothing
 * - never: Function never returns (throws error or infinite loop)
 * 
 * WHY IT MATTERS:
 * - Prevents null/undefined errors
 * - Makes function contracts explicit
 * - Better error handling
 * - Type-safe error handling
 */

// ============================================
// EXAMPLE 1: API Response Handler with null/undefined
// ============================================
// Real-world scenario: Handling API responses that might fail

type ApiResponse<T> = {
    success: true;
    data: T;
    error: null;
} | {
    success: false;
    data: null;
    error: string;
};

interface User {
    id: number;
    name: string;
    email: string;
}

// Simulating API calls
function fetchUser(userId: number): ApiResponse<User> {
    // Simulate API call
    if (userId > 0 && userId <= 100) {
        return {
            success: true,
            data: {
                id: userId,
                name: `User ${userId}`,
                email: `user${userId}@example.com`
            },
            error: null
        };
    }
    return {
        success: false,
        data: null,
        error: `User with ID ${userId} not found`
    };
}

function handleApiResponse<T>(response: ApiResponse<T>): void {
    if (response.success) {
        // TypeScript knows data is T and error is null here
        console.log("✅ Success:", response.data);
        // console.log(response.error); // Error: Property 'error' doesn't exist on success type
    } else {
        // TypeScript knows data is null and error is string here
        console.log("❌ Error:", response.error);
        // console.log(response.data); // Error: Property 'data' doesn't exist on error type
    }
}

// Usage
const userResponse1 = fetchUser(42);
handleApiResponse(userResponse1);
// Expected Output: ✅ Success: { id: 42, name: 'User 42', email: 'user42@example.com' }

const userResponse2 = fetchUser(999);
handleApiResponse(userResponse2);
// Expected Output: ❌ Error: User with ID 999 not found

// ============================================
// EXAMPLE 2: Error Handler with never type
// ============================================
// Real-world scenario: Creating a robust error handling system

class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ValidationError";
    }
}

class DatabaseError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "DatabaseError";
    }
}

// Function that never returns (always throws)
function throwValidationError(message: string): never {
    throw new ValidationError(message);
}

// Function that never returns (infinite loop - example)
function infiniteLoop(): never {
    while (true) {
        // This function never returns
    }
}

// Type-safe error handler
function handleError(error: unknown): void {
    if (error instanceof ValidationError) {
        console.log(`Validation Error: ${error.message}`);
        // Log to validation error service
    } else if (error instanceof DatabaseError) {
        console.log(`Database Error: ${error.message}`);
        // Log to database error service
    } else if (error instanceof Error) {
        console.log(`Unknown Error: ${error.message}`);
    } else {
        console.log("Unexpected error occurred");
    }
}

// Function with explicit return types
function processUserInput(input: string | null | undefined): string {
    // Handle null and undefined explicitly
    if (input === null || input === undefined) {
        throwValidationError("Input cannot be null or undefined");
    }
    
    if (input.trim().length === 0) {
        throwValidationError("Input cannot be empty");
    }
    
    return input.trim();
}

// Usage
try {
    const result1 = processUserInput("  Hello World  ");
    console.log(`Processed: "${result1}"`);
    // Expected Output: Processed: "Hello World"
} catch (error) {
    handleError(error);
}

try {
    const result2 = processUserInput(null);
    console.log(`Processed: "${result2}"`);
} catch (error) {
    handleError(error);
    // Expected Output: Validation Error: Input cannot be null or undefined
}

try {
    const result3 = processUserInput("   ");
    console.log(`Processed: "${result3}"`);
} catch (error) {
    handleError(error);
    // Expected Output: Validation Error: Input cannot be empty
}

// ============================================
// BONUS: Optional Chaining and Nullish Coalescing
// ============================================

interface Address {
    street: string;
    city: string;
    zipCode: string;
}

interface Company {
    name: string;
    address?: Address; // Optional property
}

interface Employee {
    id: number;
    name: string;
    company?: Company; // Optional property
}

function getEmployeeCity(employee: Employee): string {
    // Optional chaining: safely access nested properties
    // Nullish coalescing: provide default value if null/undefined
    return employee.company?.address?.city ?? "Unknown";
}

const employee1: Employee = {
    id: 1,
    name: "John Doe",
    company: {
        name: "Tech Corp",
        address: {
            street: "123 Main St",
            city: "San Francisco",
            zipCode: "94102"
        }
    }
};

const employee2: Employee = {
    id: 2,
    name: "Jane Smith"
    // No company property
};

console.log(`\n${employee1.name} works in: ${getEmployeeCity(employee1)}`);
// Expected Output: John Doe works in: San Francisco

console.log(`${employee2.name} works in: ${getEmployeeCity(employee2)}`);
// Expected Output: Jane Smith works in: Unknown
