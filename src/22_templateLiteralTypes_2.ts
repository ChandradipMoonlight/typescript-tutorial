/**
 * ============================================
 * CONCEPT: Advanced Template Literal Types
 * ============================================
 * 
 * Advanced template literal patterns:
 * - Conditional template literals
 * - Recursive template literals
 * - String manipulation
 * - Type inference from strings
 * 
 * WHY IT MATTERS:
 * - Complex string type patterns
 * - Type-safe string parsing
 * - Better type inference
 * - Advanced utilities
 * 
 * REAL-WORLD USAGE:
 * - SQL query builders
 * - Path matching
 * - String parsing
 * - Code generation
 */

// ============================================
// EXAMPLE 1: SQL Query Builder with Type Safety
// ============================================
// Real-world scenario: Type-safe SQL query construction

type TableName = "users" | "posts" | "comments" | "products";
type ColumnName<T extends TableName> = 
    T extends "users" ? "id" | "name" | "email" | "created_at"
    : T extends "posts" ? "id" | "title" | "content" | "user_id" | "created_at"
    : T extends "comments" ? "id" | "content" | "post_id" | "user_id" | "created_at"
    : T extends "products" ? "id" | "name" | "price" | "category" | "created_at"
    : never;

type SelectQuery<T extends TableName> = `SELECT ${string} FROM ${T}`;
type WhereClause<T extends TableName> = `WHERE ${ColumnName<T>} ${string}`;
type OrderByClause<T extends TableName> = `ORDER BY ${ColumnName<T>} ${"ASC" | "DESC"}`;

type Query<T extends TableName> = 
    | SelectQuery<T>
    | `${SelectQuery<T>} ${WhereClause<T>}`
    | `${SelectQuery<T>} ${OrderByClause<T>}`
    | `${SelectQuery<T>} ${WhereClause<T>} ${OrderByClause<T>}`;

class QueryBuilder<T extends TableName> {
    private table: T;
    private columns: string[] = [];
    private whereConditions: string[] = [];
    private orderBy?: { column: ColumnName<T>; direction: "ASC" | "DESC" };
    
    constructor(table: T) {
        this.table = table;
    }
    
    select(...columns: ColumnName<T>[]): this {
        this.columns = columns;
        return this;
    }
    
    where(column: ColumnName<T>, operator: string, value: unknown): this {
        this.whereConditions.push(`${column} ${operator} ${value}`);
        return this;
    }
    
    orderBy(column: ColumnName<T>, direction: "ASC" | "DESC" = "ASC"): this {
        this.orderBy = { column, direction };
        return this;
    }
    
    build(): Query<T> {
        const columns = this.columns.length > 0 
            ? this.columns.join(", ")
            : "*";
        
        let query = `SELECT ${columns} FROM ${this.table}` as Query<T>;
        
        if (this.whereConditions.length > 0) {
            query = `${query} WHERE ${this.whereConditions.join(" AND ")}` as Query<T>;
        }
        
        if (this.orderBy) {
            query = `${query} ORDER BY ${this.orderBy.column} ${this.orderBy.direction}` as Query<T>;
        }
        
        return query;
    }
}

// Usage
const userQuery = new QueryBuilder("users");
const query = userQuery
    .select("id", "name", "email")
    .where("email", "LIKE", "%@example.com")
    .orderBy("name", "ASC")
    .build();

console.log("Generated Query:", query);
// Expected Output: Generated Query: SELECT id, name, email FROM users WHERE email LIKE %@example.com ORDER BY name ASC

// ============================================
// EXAMPLE 2: Path Matching and Parsing
// ============================================
// Real-world scenario: Type-safe route matching

type PathSegment = string;
type PathParam<T extends string> = T extends `:${infer P}` ? P : never;

// Extract parameters from path
type ExtractPathParams<T extends string> = T extends `${infer Start}/${infer Rest}`
    ? PathParam<Start> | ExtractPathParams<Rest>
    : PathParam<T>;

// Match path pattern
type MatchPath<T extends string, P extends string> = 
    T extends `${infer TStart}/${infer TRest}`
        ? P extends `${infer PStart}/${infer PRest}`
            ? (TStart extends `:${string}` ? true : TStart extends PStart ? true : false) extends true
                ? MatchPath<TRest, PRest>
                : false
            : false
        : T extends `:${string}`
            ? true
            : T extends P
                ? true
                : false;

type Route = 
    | "/users"
    | "/users/:id"
    | "/users/:id/posts"
    | "/posts/:id/comments/:commentId";

class Router {
    match<T extends Route>(
        pattern: T,
        path: string
    ): MatchPath<T, typeof path> extends true
        ? Record<ExtractPathParams<T>, string>
        : null {
        // Simplified matching logic
        const patternParts = pattern.split("/");
        const pathParts = path.split("/");
        
        if (patternParts.length !== pathParts.length) {
            return null as any;
        }
        
        const params: Record<string, string> = {};
        
        for (let i = 0; i < patternParts.length; i++) {
            const patternPart = patternParts[i];
            const pathPart = pathParts[i];
            
            if (patternPart.startsWith(":")) {
                const paramName = patternPart.slice(1);
                params[paramName] = pathPart;
            } else if (patternPart !== pathPart) {
                return null as any;
            }
        }
        
        return params as any;
    }
}

// Usage
const router = new Router();

const match1 = router.match("/users/:id", "/users/123");
console.log("Match 1:", match1);
// Expected Output: Match 1: { id: '123' }

const match2 = router.match("/users/:id/posts", "/users/123/posts");
console.log("Match 2:", match2);
// Expected Output: Match 2: { id: '123' }

const match3 = router.match("/posts/:id/comments/:commentId", "/posts/456/comments/789");
console.log("Match 3:", match3);
// Expected Output: Match 3: { id: '456', commentId: '789' }

// ============================================
// BONUS: String Manipulation Utilities
// ============================================

// Uppercase first letter
type Capitalize<T extends string> = T extends `${infer First}${infer Rest}`
    ? `${Uppercase<First>}${Rest}`
    : T;

// Lowercase first letter
type Uncapitalize<T extends string> = T extends `${infer First}${infer Rest}`
    ? `${Lowercase<First>}${Rest}`
    : T;

// Convert to PascalCase
type PascalCase<T extends string> = T extends `${infer First}_${infer Rest}`
    ? `${Capitalize<First>}${PascalCase<Rest>}`
    : Capitalize<T>;

// Convert to camelCase
type CamelCase<T extends string> = T extends `${infer First}_${infer Rest}`
    ? `${Uncapitalize<First>}${CamelCase<Rest>}`
    : Uncapitalize<T>;

type SnakeCase = "user_name" | "first_name" | "last_name";
type PascalCaseType = PascalCase<SnakeCase>; // "UserName" | "FirstName" | "LastName"
type CamelCaseType = CamelCase<SnakeCase>; // "userName" | "firstName" | "lastName"

console.log("\nType transformations:");
console.log("SnakeCase -> PascalCase:", "user_name" as PascalCase<"user_name">);
console.log("SnakeCase -> camelCase:", "user_name" as CamelCase<"user_name">);
