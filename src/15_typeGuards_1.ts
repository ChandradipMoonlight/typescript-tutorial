/**
 * ============================================
 * CONCEPT: Type Guards in TypeScript
 * ============================================
 * 
 * Type guards are expressions that narrow down types at runtime.
 * Types:
 * - typeof guards
 * - instanceof guards
 * - in operator guards
 * - Custom type guard functions
 * - Discriminated unions
 * 
 * WHY IT MATTERS:
 * - Runtime type safety
 * - Type narrowing
 * - Better error handling
 * - Safer code
 * 
 * REAL-WORLD USAGE:
 * - API response validation
 * - Form validation
 * - Error handling
 * - Data parsing
 */

// ============================================
// EXAMPLE 1: API Response Validation
// ============================================
// Real-world scenario: Validating API responses

interface UserResponse {
    id: number;
    name: string;
    email: string;
    age: number;
}

interface ErrorResponse {
    error: string;
    code: number;
}

type ApiResponse = UserResponse | ErrorResponse;

// Type guard function
function isUserResponse(response: unknown): response is UserResponse {
    return (
        typeof response === "object" &&
        response !== null &&
        "id" in response &&
        "name" in response &&
        "email" in response &&
        "age" in response &&
        typeof (response as UserResponse).id === "number" &&
        typeof (response as UserResponse).name === "string" &&
        typeof (response as UserResponse).email === "string" &&
        typeof (response as UserResponse).age === "number"
    );
}

function isErrorResponse(response: unknown): response is ErrorResponse {
    return (
        typeof response === "object" &&
        response !== null &&
        "error" in response &&
        "code" in response &&
        typeof (response as ErrorResponse).error === "string" &&
        typeof (response as ErrorResponse).code === "number"
    );
}

class ApiClient {
    async fetchUser(userId: number): Promise<ApiResponse> {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                if (userId > 0) {
                    resolve({
                        id: userId,
                        name: "John Doe",
                        email: "john@example.com",
                        age: 30
                    });
                } else {
                    resolve({
                        error: "User not found",
                        code: 404
                    });
                }
            }, 100);
        });
    }
    
    handleResponse(response: unknown): void {
        if (isUserResponse(response)) {
            // TypeScript knows response is UserResponse here
            console.log(`✅ User: ${response.name} (${response.email})`);
            console.log(`   Age: ${response.age}`);
        } else if (isErrorResponse(response)) {
            // TypeScript knows response is ErrorResponse here
            console.log(`❌ Error [${response.code}]: ${response.error}`);
        } else {
            console.log("❌ Unknown response format");
        }
    }
}

// Usage
const client = new ApiClient();

client.fetchUser(1).then(response => {
    client.handleResponse(response);
    // Expected Output: ✅ User: John Doe (john@example.com)
    // Expected Output:    Age: 30
});

client.fetchUser(0).then(response => {
    client.handleResponse(response);
    // Expected Output: ❌ Error [404]: User not found
});

// ============================================
// EXAMPLE 2: Form Validation with Type Guards
// ============================================
// Real-world scenario: Type-safe form validation

type ValidationResult =
    | { valid: true; data: FormData }
    | { valid: false; errors: string[] };

interface FormData {
    email: string;
    password: string;
    age: number;
    agreeToTerms: boolean;
}

// Type guard for string
function isString(value: unknown): value is string {
    return typeof value === "string";
}

// Type guard for number
function isNumber(value: unknown): value is number {
    return typeof value === "number" && !isNaN(value);
}

// Type guard for boolean
function isBoolean(value: unknown): value is boolean {
    return typeof value === "boolean";
}

class FormValidator {
    validateEmail(email: unknown): email is string {
        if (!isString(email)) {
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    validatePassword(password: unknown): password is string {
        if (!isString(password)) {
            return false;
        }
        return password.length >= 8;
    }
    
    validateAge(age: unknown): age is number {
        if (!isNumber(age)) {
            return false;
        }
        return age >= 18 && age <= 120;
    }
    
    validateForm(data: unknown): ValidationResult {
        const errors: string[] = [];
        
        if (typeof data !== "object" || data === null) {
            return { valid: false, errors: ["Invalid form data"] };
        }
        
        const form = data as Record<string, unknown>;
        
        // Validate email
        if (!this.validateEmail(form.email)) {
            errors.push("Invalid email address");
        }
        
        // Validate password
        if (!this.validatePassword(form.password)) {
            errors.push("Password must be at least 8 characters");
        }
        
        // Validate age
        if (!this.validateAge(form.age)) {
            errors.push("Age must be between 18 and 120");
        }
        
        // Validate agreeToTerms
        if (!isBoolean(form.agreeToTerms) || !form.agreeToTerms) {
            errors.push("You must agree to the terms");
        }
        
        if (errors.length > 0) {
            return { valid: false, errors };
        }
        
        return {
            valid: true,
            data: {
                email: form.email as string,
                password: form.password as string,
                age: form.age as number,
                agreeToTerms: form.agreeToTerms as boolean
            }
        };
    }
}

// Usage
const validator = new FormValidator();

// Valid form
const validForm = {
    email: "john@example.com",
    password: "securepass123",
    age: 25,
    agreeToTerms: true
};

const result1 = validator.validateForm(validForm);
if (result1.valid) {
    console.log("✅ Form is valid!");
    console.log("Data:", result1.data);
    // Expected Output: ✅ Form is valid!
    // Expected Output: Data: { email: 'john@example.com', password: 'securepass123', age: 25, agreeToTerms: true }
} else {
    console.log("❌ Form errors:", result1.errors);
}

// Invalid form
const invalidForm = {
    email: "invalid-email",
    password: "short",
    age: 15,
    agreeToTerms: false
};

const result2 = validator.validateForm(invalidForm);
if (result2.valid) {
    console.log("✅ Form is valid!");
} else {
    console.log("❌ Form errors:", result2.errors);
    // Expected Output: ❌ Form errors: [ 'Invalid email address', 'Password must be at least 8 characters', 'Age must be between 18 and 120', 'You must agree to the terms' ]
}
