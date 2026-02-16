/**
 * ============================================
 * CONCEPT: Mapped Types in TypeScript
 * ============================================
 * 
 * Mapped types allow you to create new types by transforming
 * properties of existing types.
 * 
 * WHY IT MATTERS:
 * - Type transformations
 * - DRY principle
 * - Flexible type definitions
 * - Better type safety
 * 
 * REAL-WORLD USAGE:
 * - API transformations
 * - Form state management
 * - Database models
 * - Configuration types
 */

// ============================================
// EXAMPLE 1: API Request/Response Transformations
// ============================================
// Real-world scenario: Transforming API types

interface User {
    id: number;
    name: string;
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
}

// Make all properties optional
type PartialUser = {
    [K in keyof User]?: User[K];
};

// Make all properties required
type RequiredUser = {
    [K in keyof User]-?: User[K];
};

// Make all properties readonly
type ReadonlyUser = {
    readonly [K in keyof User]: User[K];
};

// Make specific properties optional
type OptionalUserFields = {
    [K in keyof User as K extends "password" | "updatedAt" ? never : K]: User[K];
} & {
    password?: string;
    updatedAt?: Date;
};

// Create API response (exclude sensitive fields)
type UserResponse = {
    [K in keyof User as K extends "password" ? never : K]: User[K];
};

// Create API request (exclude auto-generated fields)
type CreateUserRequest = {
    [K in keyof User as K extends "id" | "createdAt" | "updatedAt" ? never : K]: User[K];
};

// Create update request (all fields optional except id)
type UpdateUserRequest = {
    id: number;
} & {
    [K in keyof User as K extends "id" | "createdAt" | "updatedAt" ? never : K]?: User[K];
};

class UserApi {
    // Create user from request
    createUser(request: CreateUserRequest): User {
        const now = new Date();
        return {
            ...request,
            id: Date.now(),
            createdAt: now,
            updatedAt: now
        };
    }
    
    // Transform user to response (remove password)
    toResponse(user: User): UserResponse {
        const { password, ...response } = user;
        return response;
    }
    
    // Update user from request
    updateUser(user: User, request: UpdateUserRequest): User {
        return {
            ...user,
            ...request,
            updatedAt: new Date()
        };
    }
}

// Usage
const api = new UserApi();

const createRequest: CreateUserRequest = {
    name: "John Doe",
    email: "john@example.com",
    password: "secret123"
};

const user = api.createUser(createRequest);
console.log("Created user:", user);
// Expected Output: Created user: { id: 1705324800000, name: 'John Doe', ... }

const response = api.toResponse(user);
console.log("User response (no password):", response);
// Expected Output: User response (no password): { id: 1705324800000, name: 'John Doe', email: 'john@example.com', ... }

const updateRequest: UpdateUserRequest = {
    id: user.id,
    name: "John Updated"
};

const updatedUser = api.updateUser(user, updateRequest);
console.log("Updated user:", updatedUser.name);
// Expected Output: Updated user: John Updated

// ============================================
// EXAMPLE 2: Form State Management
// ============================================
// Real-world scenario: Type-safe form handling

interface Product {
    name: string;
    description: string;
    price: number;
    category: string;
    inStock: boolean;
}

// Create form state with all fields optional and error tracking
type FormState<T> = {
    [K in keyof T]?: {
        value: T[K];
        error?: string;
        touched: boolean;
    };
};

// Create validation result
type ValidationResult<T> = {
    [K in keyof T]?: string; // Error message for each field
};

class FormManager<T extends Record<string, any>> {
    private state: FormState<T> = {} as FormState<T>;
    
    setField<K extends keyof T>(
        field: K,
        value: T[K],
        error?: string
    ): void {
        this.state[field] = {
            value,
            error,
            touched: true
        };
    }
    
    getField<K extends keyof T>(field: K): T[K] | undefined {
        return this.state[field]?.value;
    }
    
    getError<K extends keyof T>(field: K): string | undefined {
        return this.state[field]?.error;
    }
    
    validate(validator: (data: Partial<T>) => ValidationResult<T>): boolean {
        const data = this.getData();
        const errors = validator(data);
        
        let isValid = true;
        for (const [field, error] of Object.entries(errors)) {
            if (error) {
                this.setField(field as keyof T, this.getField(field as keyof T)!, error);
                isValid = false;
            }
        }
        
        return isValid;
    }
    
    getData(): Partial<T> {
        const data: Partial<T> = {};
        for (const [key, field] of Object.entries(this.state)) {
            if (field) {
                data[key as keyof T] = field.value;
            }
        }
        return data;
    }
    
    reset(): void {
        this.state = {} as FormState<T>;
    }
}

// Usage
const productForm = new FormManager<Product>();

// Set form fields
productForm.setField("name", "Laptop");
productForm.setField("description", "High-performance laptop");
productForm.setField("price", 999.99);
productForm.setField("category", "Electronics");
productForm.setField("inStock", true);

// Validate
const isValid = productForm.validate((data) => {
    const errors: ValidationResult<Product> = {};
    
    if (!data.name || (data.name as string).length < 3) {
        errors.name = "Name must be at least 3 characters";
    }
    
    if (data.price !== undefined && data.price <= 0) {
        errors.price = "Price must be greater than 0";
    }
    
    return errors;
});

console.log("Form valid:", isValid);
console.log("Form data:", productForm.getData());
// Expected Output: Form valid: true
// Expected Output: Form data: { name: 'Laptop', description: 'High-performance laptop', ... }
