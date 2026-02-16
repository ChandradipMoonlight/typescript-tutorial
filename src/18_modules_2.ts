/**
 * ============================================
 * CONCEPT: Advanced Module Patterns
 * ============================================
 * 
 * Advanced module features:
 * - Re-exports
 * - Type-only imports
 * - Namespace imports
 * - Dynamic imports
 * - Module augmentation
 * 
 * WHY IT MATTERS:
 * - Better code organization
 * - Performance (code splitting)
 * - Type safety
 * - Library design
 * 
 * REAL-WORLD USAGE:
 * - Barrel exports
 * - Lazy loading
 * - Plugin systems
 * - Type definitions
 */

// ============================================
// EXAMPLE 1: Barrel Export Pattern
// ============================================
// Real-world scenario: Organizing exports from a package

// Re-export everything from modules_1
export * from './17_modules_1';

// Additional exports
export interface UserPreferences {
    theme: "light" | "dark";
    language: string;
    notifications: boolean;
}

export class UserPreferencesService {
    private preferences: Map<string, UserPreferences> = new Map();
    
    setPreferences(userId: string, prefs: UserPreferences): void {
        this.preferences.set(userId, prefs);
        console.log(`Set preferences for user: ${userId}`);
    }
    
    getPreferences(userId: string): UserPreferences | undefined {
        return this.preferences.get(userId);
    }
}

// Type-only export
export type { User as UserType, UserRole as RoleType };

// ============================================
// EXAMPLE 2: Dynamic Imports (Lazy Loading)
// ============================================
// Real-world scenario: Code splitting and lazy loading

interface LazyModule {
    load(): Promise<void>;
    isLoaded(): boolean;
}

class LazyUserModule implements LazyModule {
    private loaded = false;
    private module: any = null;
    
    async load(): Promise<void> {
        if (this.loaded) {
            console.log("Module already loaded");
            return;
        }
        
        // Simulate dynamic import
        console.log("Loading user module...");
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // In real app: const module = await import('./userModule');
        this.module = {
            UserService: class {
                getUsers() { return []; }
            }
        };
        
        this.loaded = true;
        console.log("User module loaded");
    }
    
    isLoaded(): boolean {
        return this.loaded;
    }
    
    getModule(): any {
        if (!this.loaded) {
            throw new Error("Module not loaded. Call load() first.");
        }
        return this.module;
    }
}

// Usage
const lazyModule = new LazyUserModule();

// Load module on demand
lazyModule.load().then(() => {
    const module = lazyModule.getModule();
    const service = new module.UserService();
    console.log("Using lazy-loaded module");
    // Expected Output:
    // Loading user module...
    // User module loaded
    // Using lazy-loaded module
});

// ============================================
// BONUS: Namespace Imports
// ============================================

// Create a namespace-like module
export namespace Api {
    export interface Request {
        method: string;
        url: string;
        headers: Record<string, string>;
    }
    
    export interface Response<T> {
        data: T;
        status: number;
    }
    
    export class Client {
        async get<T>(url: string): Promise<Response<T>> {
            return { data: {} as T, status: 200 };
        }
    }
}

// Usage (in another file):
// import * as Api from './modules_2';
// const client = new Api.Client();
// const response = await client.get<{ id: number }>('/users');

// ============================================
// BONUS: Type-Only Imports
// ============================================

// Type-only import example (commented out as it would be in another file)
// import type { User, UserRole } from './modules_1';
// 
// function processUser(user: User): void {
//     console.log(user.name);
// }

// This prevents importing values, only types
// Useful for avoiding side effects and reducing bundle size
