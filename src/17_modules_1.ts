/**
 * ============================================
 * CONCEPT: ES Modules in TypeScript
 * ============================================
 * 
 * TypeScript supports ES6 modules:
 * - import/export statements
 * - Default exports
 * - Named exports
 * - Re-exports
 * - Type-only imports/exports
 * 
 * WHY IT MATTERS:
 * - Code organization
 * - Dependency management
 * - Tree-shaking
 * - Better tooling
 * 
 * REAL-WORLD USAGE:
 * - Component libraries
 * - Utility modules
 * - API clients
 * - Shared types
 */

// ============================================
// EXAMPLE 1: User Service Module
// ============================================
// Real-world scenario: Modular service architecture

// Named exports
export interface User {
    id: string;
    name: string;
    email: string;
    role: "user" | "admin";
}

export type UserRole = User["role"];

export interface CreateUserDto {
    name: string;
    email: string;
    role: UserRole;
}

export interface UpdateUserDto {
    name?: string;
    email?: string;
    role?: UserRole;
}

// Named export - class
export class UserService {
    private users: User[] = [];
    
    create(data: CreateUserDto): User {
        const newUser: User = {
            id: `user-${Date.now()}`,
            ...data
        };
        this.users.push(newUser);
        console.log(`Created user: ${newUser.name}`);
        return newUser;
    }
    
    findById(id: string): User | undefined {
        return this.users.find(u => u.id === id);
    }
    
    findAll(): User[] {
        return [...this.users];
    }
    
    update(id: string, data: UpdateUserDto): User | null {
        const user = this.findById(id);
        if (!user) return null;
        
        Object.assign(user, data);
        console.log(`Updated user: ${user.name}`);
        return user;
    }
    
    delete(id: string): boolean {
        const index = this.users.findIndex(u => u.id === id);
        if (index === -1) return false;
        
        this.users.splice(index, 1);
        console.log(`Deleted user: ${id}`);
        return true;
    }
}

// Named export - function
export function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Named export - constant
export const DEFAULT_USER_ROLE: UserRole = "user";

// Default export
export default class UserRepository {
    private service: UserService;
    
    constructor() {
        this.service = new UserService();
    }
    
    getService(): UserService {
        return this.service;
    }
}

// Usage (this would be in a different file)
// import UserService, { User, CreateUserDto, validateEmail } from './modules_1';
// 
// const service = new UserService();
// const user = service.create({ name: "John", email: "john@example.com", role: "user" });
