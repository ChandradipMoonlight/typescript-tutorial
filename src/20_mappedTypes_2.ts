/**
 * ============================================
 * CONCEPT: Advanced Mapped Types
 * ============================================
 * 
 * Advanced mapped type patterns:
 * - Conditional mapped types
 * - Key remapping
 * - Template literal types in mapped types
 * - Recursive mapped types
 * 
 * WHY IT MATTERS:
 * - Complex type transformations
 * - Type utilities
 * - Better type inference
 * - Advanced patterns
 * 
 * REAL-WORLD USAGE:
 * - Deep partial/required
 * - Property modifiers
 * - Type utilities
 * - Framework internals
 */

// ============================================
// EXAMPLE 1: Deep Partial and Required
// ============================================
// Real-world scenario: Nested object transformations

interface Address {
    street: string;
    city: string;
    zipCode: string;
    country: string;
}

interface Company {
    name: string;
    address: Address;
    employees: number;
}

interface User {
    id: string;
    name: string;
    email: string;
    company: Company;
}

// Deep partial - makes all nested properties optional
type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Deep required - makes all nested properties required
type DeepRequired<T> = {
    [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

// Deep readonly - makes all nested properties readonly
type DeepReadonly<T> = {
    readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

// Usage
type PartialUser = DeepPartial<User>;
type RequiredUser = DeepRequired<User>;
type ReadonlyUser = DeepReadonly<User>;

const partialUser: PartialUser = {
    name: "John",
    company: {
        name: "Tech Corp"
        // address is optional now
    }
};

// ============================================
// EXAMPLE 2: Property Modifiers
// ============================================
// Real-world scenario: Flexible type modifiers

// Make specific properties nullable
type Nullable<T, K extends keyof T> = {
    [P in keyof T]: P extends K ? T[P] | null : T[P];
};

// Make specific properties optional
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Make specific properties required
type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

// Pick properties by value type
type PickByType<T, U> = {
    [K in keyof T as T[K] extends U ? K : never]: T[K];
};

// Omit properties by value type
type OmitByType<T, U> = {
    [K in keyof T as T[K] extends U ? never : K]: T[K];
};

interface Product {
    id: string;
    name: string;
    price: number;
    description: string | null;
    category: string;
    tags: string[];
}

// Make description nullable (it already is, but this is an example)
type ProductWithNullableDesc = Nullable<Product, "description">;

// Make name and category optional
type ProductWithOptionalFields = Optional<Product, "name" | "category">;

// Make description required (remove null)
type ProductWithRequiredDesc = RequiredFields<Product, "description">;

// Pick only string properties
type StringProperties = PickByType<Product, string>;
// Result: { id: string; name: string; description: string | null; category: string; }

// Pick only number properties
type NumberProperties = PickByType<Product, number>;
// Result: { price: number; }

// Omit string properties
type NonStringProperties = OmitByType<Product, string>;
// Result: { price: number; tags: string[]; }

// ============================================
// EXAMPLE 3: Key Remapping with Template Literals
// ============================================
// Real-world scenario: API transformation

interface User {
    id: number;
    firstName: string;
    lastName: string;
    emailAddress: string;
}

// Convert camelCase to snake_case
type ToSnakeCase<T extends string> = T extends `${infer R}${infer Rest}`
    ? `${R extends Uppercase<R> ? "_" : ""}${Lowercase<R>}${ToSnakeCase<Rest>}`
    : T;

// Transform object keys to snake_case
type SnakeCaseKeys<T> = {
    [K in keyof T as ToSnakeCase<string & K>]: T[K];
};

// Transform object keys to camelCase
type CamelCaseKeys<T> = {
    [K in keyof T as CamelCase<string & K>]: T[K];
};

type CamelCase<S extends string> = S extends `${infer P1}_${infer P2}${infer P3}`
    ? `${Lowercase<P1>}${Uppercase<P2>}${CamelCase<P3>}`
    : Lowercase<S>;

// API response with snake_case
type UserApiResponse = SnakeCaseKeys<User>;
// Result: { id: number; first_name: string; last_name: string; email_address: string; }

// Transform API response to camelCase
type UserFromApi = CamelCaseKeys<UserApiResponse>;
// Result: { id: number; firstName: string; lastName: string; emailAddress: string; }

// ============================================
// BONUS: Record Utilities
// ============================================

// Create record with specific value type
type StringRecord<T extends string> = Record<T, string>;
type NumberRecord<T extends string> = Record<T, number>;

type Status = "pending" | "processing" | "completed";
type StatusMessages = StringRecord<Status>;
// Result: { pending: string; processing: string; completed: string; }

const messages: StatusMessages = {
    pending: "Waiting",
    processing: "In progress",
    completed: "Done"
};

// Create record from array
type ArrayToRecord<T extends readonly string[]> = {
    [K in T[number]]: string;
};

const roles = ["admin", "user", "guest"] as const;
type RoleRecord = ArrayToRecord<typeof roles>;
// Result: { admin: string; user: string; guest: string; }

const roleNames: RoleRecord = {
    admin: "Administrator",
    user: "Regular User",
    guest: "Guest User"
};

console.log("Role names:", roleNames);
// Expected Output: Role names: { admin: 'Administrator', user: 'Regular User', guest: 'Guest User' }
