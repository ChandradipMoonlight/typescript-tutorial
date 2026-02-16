/**
 * ============================================
 * CONCEPT: Utility Types in TypeScript
 * ============================================
 * 
 * TypeScript provides built-in utility types to transform types:
 * - Partial<T>: Makes all properties optional
 * - Required<T>: Makes all properties required
 * - Readonly<T>: Makes all properties readonly
 * - Pick<T, K>: Select specific properties
 * - Omit<T, K>: Remove specific properties
 * - Record<K, T>: Create object type with keys K and values T
 * 
 * WHY IT MATTERS:
 * - Type transformations
 * - Code reusability
 * - Type safety
 * - Better API design
 * 
 * REAL-WORLD USAGE:
 * - API request/response types
 * - Form handling
 * - State management
 * - Database models
 */

// ============================================
// EXAMPLE 1: User Management with Utility Types
// ============================================
// Real-world scenario: CRUD operations with type safety

interface User {
    id: string;
    name: string;
    email: string;
    age: number;
    role: "user" | "admin";
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Partial: All properties optional (useful for updates)
type UserUpdate = Partial<User>;

// Pick: Select only specific properties
type UserPublic = Pick<User, "id" | "name" | "email">;

// Omit: Remove specific properties
type UserCreate = Omit<User, "id" | "createdAt" | "updatedAt">;

// Required: Make all properties required
type UserRequired = Required<User>;

// Readonly: Make all properties readonly
type UserReadonly = Readonly<User>;

class UserService {
    private users: User[] = [];
    
    // Create user (omit id and timestamps)
    create(data: UserCreate): User {
        const newUser: User = {
            ...data,
            id: `user-${Date.now()}`,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this.users.push(newUser);
        console.log(`Created user: ${newUser.name}`);
        return newUser;
    }
    
    // Update user (partial - only update provided fields)
    update(id: string, updates: UserUpdate): User | null {
        const user = this.users.find(u => u.id === id);
        if (!user) {
            console.log(`User ${id} not found`);
            return null;
        }
        
        const updatedUser: User = {
            ...user,
            ...updates,
            updatedAt: new Date()
        };
        
        const index = this.users.indexOf(user);
        this.users[index] = updatedUser;
        console.log(`Updated user: ${updatedUser.name}`);
        return updatedUser;
    }
    
    // Get public user info (pick only safe fields)
    getPublicInfo(id: string): UserPublic | null {
        const user = this.users.find(u => u.id === id);
        if (!user) return null;
        
        return {
            id: user.id,
            name: user.name,
            email: user.email
        };
    }
    
    // Get all users
    getAll(): ReadonlyArray<User> {
        return [...this.users];
    }
}

// Usage
const userService = new UserService();

// Create user
const newUser = userService.create({
    name: "John Doe",
    email: "john@example.com",
    age: 30,
    role: "user",
    isActive: true
});
// Expected Output: Created user: John Doe

// Update user (partial update)
userService.update(newUser.id, {
    age: 31,
    isActive: false
});
// Expected Output: Updated user: John Doe

// Get public info (only safe fields)
const publicInfo = userService.getPublicInfo(newUser.id);
console.log("Public info:", publicInfo);
// Expected Output: Public info: { id: 'user-1705324800000', name: 'John Doe', email: 'john@example.com' }

// ============================================
// EXAMPLE 2: Form Handling with Utility Types
// ============================================
// Real-world scenario: Type-safe form state management

interface ProductFormData {
    name: string;
    description: string;
    price: number;
    category: string;
    inStock: boolean;
    tags: string[];
}

// Record: Create object type with specific keys
type FormErrors = Record<keyof ProductFormData, string | null>;

// Partial: All fields optional for initial state
type FormState = Partial<ProductFormData>;

class ProductForm {
    private state: FormState = {};
    private errors: FormErrors = {
        name: null,
        description: null,
        price: null,
        category: null,
        inStock: null,
        tags: null
    };
    
    // Set field value
    setField<K extends keyof ProductFormData>(
        field: K,
        value: ProductFormData[K]
    ): void {
        this.state[field] = value;
        // Clear error when field is set
        this.errors[field] = null;
    }
    
    // Set error for field
    setError<K extends keyof ProductFormData>(
        field: K,
        error: string | null
    ): void {
        this.errors[field] = error;
    }
    
    // Validate form
    validate(): boolean {
        let isValid = true;
        
        // Check required fields
        const requiredFields: Array<keyof ProductFormData> = [
            "name",
            "description",
            "price",
            "category"
        ];
        
        requiredFields.forEach(field => {
            if (!this.state[field]) {
                this.setError(field, `${field} is required`);
                isValid = false;
            }
        });
        
        // Validate price
        if (this.state.price !== undefined && this.state.price <= 0) {
            this.setError("price", "Price must be greater than 0");
            isValid = false;
        }
        
        return isValid;
    }
    
    // Get form data (only if valid)
    getData(): ProductFormData | null {
        if (!this.validate()) {
            console.log("Form has errors:", this.getErrors());
            return null;
        }
        
        return {
            name: this.state.name!,
            description: this.state.description!,
            price: this.state.price!,
            category: this.state.category!,
            inStock: this.state.inStock ?? false,
            tags: this.state.tags ?? []
        };
    }
    
    // Get errors
    getErrors(): Partial<FormErrors> {
        const errorEntries = Object.entries(this.errors)
            .filter(([_, error]) => error !== null);
        return Object.fromEntries(errorEntries) as Partial<FormErrors>;
    }
    
    // Reset form
    reset(): void {
        this.state = {};
        this.errors = {
            name: null,
            description: null,
            price: null,
            category: null,
            inStock: null,
            tags: null
        };
    }
}

// Usage
const form = new ProductForm();

// Set form fields
form.setField("name", "Laptop");
form.setField("description", "High-performance laptop");
form.setField("price", 999.99);
form.setField("category", "Electronics");
form.setField("inStock", true);
form.setField("tags", ["computer", "tech"]);

// Validate and get data
const formData = form.getData();
if (formData) {
    console.log("Form data:", formData);
    // Expected Output: Form data: { name: 'Laptop', description: 'High-performance laptop', ... }
}

// Try with invalid data
form.reset();
form.setField("name", "");
form.setField("price", -10);

const invalidData = form.getData();
console.log("Validation result:", invalidData);
// Expected Output: Form has errors: { name: 'name is required', price: 'Price must be greater than 0' }
// Validation result: null

// ============================================
// BONUS: More Utility Types
// ============================================

// Record: Create object type
type StatusCode = 200 | 201 | 400 | 404 | 500;
type StatusMessages = Record<StatusCode, string>;

const messages: StatusMessages = {
    200: "OK",
    201: "Created",
    400: "Bad Request",
    404: "Not Found",
    500: "Internal Server Error"
};

console.log("\nStatus messages:", messages);
// Expected Output: Status messages: { '200': 'OK', '201': 'Created', ... }

// Extract and Exclude (for union types)
type AllStatus = "pending" | "processing" | "completed" | "cancelled";
type ActiveStatus = Exclude<AllStatus, "cancelled">; // "pending" | "processing" | "completed"
type FinalStatus = Extract<AllStatus, "completed" | "cancelled">; // "completed" | "cancelled"

// NonNullable: Remove null and undefined
type MaybeString = string | null | undefined;
type DefiniteString = NonNullable<MaybeString>; // string

// Parameters: Extract function parameters
type MyFunction = (a: string, b: number) => boolean;
type MyParams = Parameters<MyFunction>; // [string, number]

// ReturnType: Extract return type
type MyReturn = ReturnType<MyFunction>; // boolean
