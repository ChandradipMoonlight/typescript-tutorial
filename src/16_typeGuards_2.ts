/**
 * ============================================
 * CONCEPT: Advanced Type Guards
 * ============================================
 * 
 * Advanced type guard patterns:
 * - Discriminated unions
 * - instanceof guards
 * - in operator guards
 * - Assertion functions
 * - Type predicate functions
 * 
 * WHY IT MATTERS:
 * - Complex type narrowing
 * - Runtime type checking
 * - Better error handling
 * - Safer type assertions
 * 
 * REAL-WORLD USAGE:
 * - State machines
 * - Error handling
 * - Polymorphic types
 * - API clients
 */

// ============================================
// EXAMPLE 1: Discriminated Union Pattern
// ============================================
// Real-world scenario: State machine with type safety

// Discriminated union using a common "type" property
type LoadingState = {
    type: "loading";
};

type SuccessState<T> = {
    type: "success";
    data: T;
};

type ErrorState = {
    type: "error";
    error: string;
    code: number;
};

type AsyncState<T> = LoadingState | SuccessState<T> | ErrorState;

// Type guards for discriminated union
function isLoading<T>(state: AsyncState<T>): state is LoadingState {
    return state.type === "loading";
}

function isSuccess<T>(state: AsyncState<T>): state is SuccessState<T> {
    return state.type === "success";
}

function isError<T>(state: AsyncState<T>): state is ErrorState {
    return state.type === "error";
}

class DataFetcher<T> {
    private state: AsyncState<T> = { type: "loading" };
    
    setLoading(): void {
        this.state = { type: "loading" };
    }
    
    setSuccess(data: T): void {
        this.state = { type: "success", data };
    }
    
    setError(error: string, code: number = 500): void {
        this.state = { type: "error", error, code };
    }
    
    getState(): AsyncState<T> {
        return this.state;
    }
    
    handleState(callbacks: {
        onLoading?: () => void;
        onSuccess?: (data: T) => void;
        onError?: (error: string, code: number) => void;
    }): void {
        if (isLoading(this.state)) {
            callbacks.onLoading?.();
        } else if (isSuccess(this.state)) {
            // TypeScript knows state.data exists here
            callbacks.onSuccess?.(this.state.data);
        } else if (isError(this.state)) {
            // TypeScript knows state.error and state.code exist here
            callbacks.onError?.(this.state.error, this.state.code);
        }
    }
}

// Usage
interface User {
    id: number;
    name: string;
}

const fetcher = new DataFetcher<User>();

// Set loading state
fetcher.setLoading();
fetcher.handleState({
    onLoading: () => console.log("⏳ Loading user data...")
});
// Expected Output: ⏳ Loading user data...

// Set success state
fetcher.setSuccess({ id: 1, name: "John Doe" });
fetcher.handleState({
    onSuccess: (user) => console.log(`✅ User loaded: ${user.name}`)
});
// Expected Output: ✅ User loaded: John Doe

// Set error state
fetcher.setError("User not found", 404);
fetcher.handleState({
    onError: (error, code) => console.log(`❌ Error [${code}]: ${error}`)
});
// Expected Output: ❌ Error [404]: User not found

// ============================================
// EXAMPLE 2: Custom Error Classes with instanceof
// ============================================
// Real-world scenario: Type-safe error handling

// Custom error classes
class ValidationError extends Error {
    constructor(
        message: string,
        public field: string,
        public value: unknown
    ) {
        super(message);
        this.name = "ValidationError";
    }
}

class NetworkError extends Error {
    constructor(
        message: string,
        public statusCode: number,
        public url: string
    ) {
        super(message);
        this.name = "NetworkError";
    }
}

class DatabaseError extends Error {
    constructor(
        message: string,
        public query: string,
        public code: string
    ) {
        super(message);
        this.name = "DatabaseError";
    }
}

// Type guard using instanceof
function isValidationError(error: unknown): error is ValidationError {
    return error instanceof ValidationError;
}

function isNetworkError(error: unknown): error is NetworkError {
    return error instanceof NetworkError;
}

function isDatabaseError(error: unknown): error is DatabaseError {
    return error instanceof DatabaseError;
}

class ErrorHandler {
    handleError(error: unknown): void {
        if (isValidationError(error)) {
            // TypeScript knows error has field and value
            console.log(`❌ Validation Error in ${error.field}:`);
            console.log(`   Message: ${error.message}`);
            console.log(`   Value: ${JSON.stringify(error.value)}`);
        } else if (isNetworkError(error)) {
            // TypeScript knows error has statusCode and url
            console.log(`❌ Network Error:`);
            console.log(`   URL: ${error.url}`);
            console.log(`   Status: ${error.statusCode}`);
            console.log(`   Message: ${error.message}`);
        } else if (isDatabaseError(error)) {
            // TypeScript knows error has query and code
            console.log(`❌ Database Error:`);
            console.log(`   Query: ${error.query}`);
            console.log(`   Code: ${error.code}`);
            console.log(`   Message: ${error.message}`);
        } else if (error instanceof Error) {
            // Generic error
            console.log(`❌ Error: ${error.message}`);
        } else {
            console.log("❌ Unknown error occurred");
        }
    }
}

// Usage
const errorHandler = new ErrorHandler();

// Validation error
try {
    throw new ValidationError("Email is invalid", "email", "invalid-email");
} catch (error) {
    errorHandler.handleError(error);
    // Expected Output:
    // ❌ Validation Error in email:
    //    Message: Email is invalid
    //    Value: "invalid-email"
}

// Network error
try {
    throw new NetworkError("Failed to fetch", 404, "https://api.example.com/users");
} catch (error) {
    errorHandler.handleError(error);
    // Expected Output:
    // ❌ Network Error:
    //    URL: https://api.example.com/users
    //    Status: 404
    //    Message: Failed to fetch
}

// Database error
try {
    throw new DatabaseError("Connection failed", "SELECT * FROM users", "ECONNREFUSED");
} catch (error) {
    errorHandler.handleError(error);
    // Expected Output:
    // ❌ Database Error:
    //    Query: SELECT * FROM users
    //    Code: ECONNREFUSED
    //    Message: Connection failed
}

// ============================================
// BONUS: Assertion Functions
// ============================================

// Assertion function (throws if condition is false)
function assertIsString(value: unknown): asserts value is string {
    if (typeof value !== "string") {
        throw new Error("Value is not a string");
    }
}

function assertIsNumber(value: unknown): asserts value is number {
    if (typeof value !== "number" || isNaN(value)) {
        throw new Error("Value is not a number");
    }
}

function processValue(value: unknown): void {
    try {
        assertIsString(value);
        // TypeScript knows value is string here
        console.log(`String length: ${value.length}`);
    } catch (error) {
        console.log("Not a string");
    }
}

processValue("Hello");
// Expected Output: String length: 5

processValue(123);
// Expected Output: Not a string

// ============================================
// BONUS: in Operator Guards
// ============================================

interface Dog {
    type: "dog";
    bark: () => void;
    breed: string;
}

interface Cat {
    type: "cat";
    meow: () => void;
    color: string;
}

type Pet = Dog | Cat;

function handlePet(pet: Pet): void {
    // Using 'in' operator for type narrowing
    if ("bark" in pet) {
        // TypeScript knows pet is Dog
        console.log(`Dog breed: ${pet.breed}`);
        pet.bark();
    } else if ("meow" in pet) {
        // TypeScript knows pet is Cat
        console.log(`Cat color: ${pet.color}`);
        pet.meow();
    }
}

const myDog: Dog = {
    type: "dog",
    breed: "Golden Retriever",
    bark: () => console.log("Woof!")
};

const myCat: Cat = {
    type: "cat",
    color: "Orange",
    meow: () => console.log("Meow!")
};

handlePet(myDog);
// Expected Output: Dog breed: Golden Retriever
// Expected Output: Woof!

handlePet(myCat);
// Expected Output: Cat color: Orange
// Expected Output: Meow!
