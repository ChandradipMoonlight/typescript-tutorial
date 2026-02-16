/**
 * ============================================
 * CONCEPT: Advanced Interface Features
 * ============================================
 * 
 * Advanced interface features:
 * - Readonly properties
 * - Index signatures
 * - Interface merging
 * - Optional properties
 * - Function types in interfaces
 * - Generic interfaces
 * 
 * WHY IT MATTERS:
 * - Immutability
 * - Flexible object shapes
 * - Extensible APIs
 * - Type-safe dynamic properties
 * 
 * REAL-WORLD USAGE:
 * - Configuration objects
 * - State management
 * - Plugin systems
 * - API contracts
 */

// ============================================
// EXAMPLE 1: Configuration System with Advanced Interfaces
// ============================================
// Real-world scenario: Application configuration with validation

// Readonly interface for immutable config
interface AppConfig {
    readonly appName: string;
    readonly version: string;
    readonly environment: "development" | "staging" | "production";
    readonly port: number;
    readonly database: DatabaseConfig;
    readonly features: FeatureFlags;
}

interface DatabaseConfig {
    readonly host: string;
    readonly port: number;
    readonly name: string;
    readonly username: string;
    readonly password: string;
}

// Index signature for dynamic feature flags
interface FeatureFlags {
    [key: string]: boolean;
    enableLogging: boolean;
    enableCache: boolean;
    enableAnalytics: boolean;
}

// Interface with function types
interface Logger {
    log(message: string): void;
    error(message: string, error?: Error): void;
    warn(message: string): void;
    info(message: string): void;
}

// Generic interface
interface Repository<T> {
    findById(id: string): Promise<T | null>;
    findAll(): Promise<T[]>;
    create(entity: Omit<T, "id">): Promise<T>;
    update(id: string, entity: Partial<T>): Promise<T>;
    delete(id: string): Promise<boolean>;
}

// Implementation
class ConfigManager {
    private config: AppConfig;
    private logger: Logger;
    
    constructor(config: AppConfig, logger: Logger) {
        this.config = config;
        this.logger = logger;
    }
    
    getConfig(): Readonly<AppConfig> {
        return this.config;
    }
    
    isFeatureEnabled(feature: string): boolean {
        return this.config.features[feature] ?? false;
    }
    
    validate(): boolean {
        if (!this.config.appName) {
            this.logger.error("App name is required");
            return false;
        }
        if (this.config.port < 1 || this.config.port > 65535) {
            this.logger.error("Invalid port number");
            return false;
        }
        this.logger.info("Configuration validated successfully");
        return true;
    }
}

// Usage
const config: AppConfig = {
    appName: "MyApp",
    version: "1.0.0",
    environment: "production",
    port: 3000,
    database: {
        host: "localhost",
        port: 5432,
        name: "mydb",
        username: "admin",
        password: "secret"
    },
    features: {
        enableLogging: true,
        enableCache: true,
        enableAnalytics: false,
        betaFeature: true // Dynamic feature flag
    }
};

const logger: Logger = {
    log: (msg) => console.log(`[LOG] ${msg}`),
    error: (msg, err) => console.error(`[ERROR] ${msg}`, err),
    warn: (msg) => console.warn(`[WARN] ${msg}`),
    info: (msg) => console.info(`[INFO] ${msg}`)
};

const configManager = new ConfigManager(config, logger);
configManager.validate();
// Expected Output: [INFO] Configuration validated successfully

console.log(`Feature enabled: ${configManager.isFeatureEnabled("enableCache")}`);
// Expected Output: Feature enabled: true

// ============================================
// EXAMPLE 2: Plugin System with Interface Merging
// ============================================
// Real-world scenario: Extensible plugin architecture

// Base plugin interface
interface Plugin {
    name: string;
    version: string;
    initialize(): void;
    destroy(): void;
}

// Interface merging - extending Plugin interface
interface Plugin {
    author?: string;
    description?: string;
}

// Generic plugin interface
interface PluginWithConfig<T> extends Plugin {
    config: T;
    updateConfig(config: Partial<T>): void;
}

// Specific plugin types
interface AuthPluginConfig {
    secretKey: string;
    tokenExpiry: number;
    enableRefreshToken: boolean;
}

interface CachePluginConfig {
    ttl: number;
    maxSize: number;
    strategy: "lru" | "fifo" | "lfu";
}

// Plugin implementations
class AuthPlugin implements PluginWithConfig<AuthPluginConfig> {
    name = "AuthPlugin";
    version = "1.0.0";
    author = "John Doe";
    description = "Authentication plugin";
    config: AuthPluginConfig = {
        secretKey: "default-secret",
        tokenExpiry: 3600,
        enableRefreshToken: true
    };
    
    initialize(): void {
        console.log(`Initializing ${this.name} v${this.version}`);
    }
    
    destroy(): void {
        console.log(`Destroying ${this.name}`);
    }
    
    updateConfig(config: Partial<AuthPluginConfig>): void {
        this.config = { ...this.config, ...config };
        console.log("Config updated:", this.config);
    }
}

class CachePlugin implements PluginWithConfig<CachePluginConfig> {
    name = "CachePlugin";
    version = "2.0.0";
    config: CachePluginConfig = {
        ttl: 300,
        maxSize: 1000,
        strategy: "lru"
    };
    
    initialize(): void {
        console.log(`Initializing ${this.name} v${this.version}`);
    }
    
    destroy(): void {
        console.log(`Destroying ${this.name}`);
    }
    
    updateConfig(config: Partial<CachePluginConfig>): void {
        this.config = { ...this.config, ...config };
        console.log("Config updated:", this.config);
    }
}

// Plugin manager
interface PluginManager {
    register(plugin: Plugin): void;
    unregister(pluginName: string): void;
    getPlugin(name: string): Plugin | undefined;
    getAllPlugins(): Plugin[];
    initializeAll(): void;
    destroyAll(): void;
}

class SimplePluginManager implements PluginManager {
    private plugins: Map<string, Plugin> = new Map();
    
    register(plugin: Plugin): void {
        this.plugins.set(plugin.name, plugin);
        console.log(`Registered plugin: ${plugin.name}`);
    }
    
    unregister(pluginName: string): void {
        const plugin = this.plugins.get(pluginName);
        if (plugin) {
            plugin.destroy();
            this.plugins.delete(pluginName);
            console.log(`Unregistered plugin: ${pluginName}`);
        }
    }
    
    getPlugin(name: string): Plugin | undefined {
        return this.plugins.get(name);
    }
    
    getAllPlugins(): Plugin[] {
        return Array.from(this.plugins.values());
    }
    
    initializeAll(): void {
        this.plugins.forEach(plugin => plugin.initialize());
    }
    
    destroyAll(): void {
        this.plugins.forEach(plugin => plugin.destroy());
    }
}

// Usage
const pluginManager: PluginManager = new SimplePluginManager();

const authPlugin = new AuthPlugin();
const cachePlugin = new CachePlugin();

pluginManager.register(authPlugin);
// Expected Output: Registered plugin: AuthPlugin

pluginManager.register(cachePlugin);
// Expected Output: Registered plugin: CachePlugin

pluginManager.initializeAll();
// Expected Output:
// Initializing AuthPlugin v1.0.0
// Initializing CachePlugin v2.0.0

// Update plugin config
authPlugin.updateConfig({ tokenExpiry: 7200 });
// Expected Output: Config updated: { secretKey: 'default-secret', tokenExpiry: 7200, enableRefreshToken: true }

console.log(`Total plugins: ${pluginManager.getAllPlugins().length}`);
// Expected Output: Total plugins: 2
