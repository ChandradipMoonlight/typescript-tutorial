/**
 * ============================================
 * CONCEPT: Advanced Enum Features
 * ============================================
 * 
 * Advanced enum features:
 * - Const enums (compile-time optimization)
 * - Reverse mapping (numeric enums)
 * - Enum as union types
 * - Computed enum members
 * - Enum merging
 * 
 * WHY IT MATTERS:
 * - Performance optimization
 * - Type safety
 * - Code organization
 * - Better tree-shaking
 * 
 * REAL-WORLD USAGE:
 * - API response codes
 * - HTTP status codes
 * - Error codes
 * - Feature flags
 */

// ============================================
// EXAMPLE 1: HTTP Status Codes with Enums
// ============================================
// Real-world scenario: RESTful API response handling

// Regular enum
enum HttpStatus {
    OK = 200,
    Created = 201,
    Accepted = 202,
    NoContent = 204,
    BadRequest = 400,
    Unauthorized = 401,
    Forbidden = 403,
    NotFound = 404,
    Conflict = 409,
    InternalServerError = 500,
    BadGateway = 502,
    ServiceUnavailable = 503
}

// String enum for status messages
enum HttpStatusMessage {
    OK = "OK",
    Created = "Created",
    Accepted = "Accepted",
    NoContent = "No Content",
    BadRequest = "Bad Request",
    Unauthorized = "Unauthorized",
    Forbidden = "Forbidden",
    NotFound = "Not Found",
    Conflict = "Conflict",
    InternalServerError = "Internal Server Error",
    BadGateway = "Bad Gateway",
    ServiceUnavailable = "Service Unavailable"
}

interface ApiResponse<T> {
    statusCode: HttpStatus;
    message: HttpStatusMessage;
    data?: T;
    error?: string;
    timestamp: Date;
}

class ApiResponseBuilder {
    static success<T>(data: T, status: HttpStatus = HttpStatus.OK): ApiResponse<T> {
        return {
            statusCode: status,
            message: HttpStatusMessage[HttpStatus[status] as keyof typeof HttpStatusMessage],
            data,
            timestamp: new Date()
        };
    }
    
    static error(
        status: HttpStatus,
        error: string
    ): ApiResponse<never> {
        return {
            statusCode: status,
            message: HttpStatusMessage[HttpStatus[status] as keyof typeof HttpStatusMessage],
            error,
            timestamp: new Date()
        };
    }
    
    static isSuccess(status: HttpStatus): boolean {
        return status >= 200 && status < 300;
    }
    
    static isError(status: HttpStatus): boolean {
        return status >= 400;
    }
    
    static getStatusCategory(status: HttpStatus): string {
        if (status >= 200 && status < 300) return "Success";
        if (status >= 300 && status < 400) return "Redirect";
        if (status >= 400 && status < 500) return "Client Error";
        if (status >= 500) return "Server Error";
        return "Unknown";
    }
}

// Usage
const successResponse = ApiResponseBuilder.success(
    { id: 1, name: "Product" },
    HttpStatus.Created
);
console.log("=== Success Response ===");
console.log(`Status: ${successResponse.statusCode} ${successResponse.message}`);
console.log(`Data:`, successResponse.data);
console.log(`Category: ${ApiResponseBuilder.getStatusCategory(successResponse.statusCode)}`);
// Expected Output:
// === Success Response ===
// Status: 201 Created
// Data: { id: 1, name: 'Product' }
// Category: Success

const errorResponse = ApiResponseBuilder.error(
    HttpStatus.NotFound,
    "Resource not found"
);
console.log("\n=== Error Response ===");
console.log(`Status: ${errorResponse.statusCode} ${errorResponse.message}`);
console.log(`Error: ${errorResponse.error}`);
console.log(`Category: ${ApiResponseBuilder.getStatusCategory(errorResponse.statusCode)}`);
// Expected Output:
// === Error Response ===
// Status: 404 Not Found
// Error: Resource not found
// Category: Client Error

// Check status types
console.log(`\nIs 200 success: ${ApiResponseBuilder.isSuccess(HttpStatus.OK)}`);
// Expected Output: Is 200 success: true

console.log(`Is 404 error: ${ApiResponseBuilder.isError(HttpStatus.NotFound)}`);
// Expected Output: Is 404 error: true

// ============================================
// EXAMPLE 2: Feature Flags and Environment Config
// ============================================
// Real-world scenario: Feature toggles and environment management

// Const enum (removed at compile time, better performance)
const enum FeatureFlag {
    EnableNewUI = "ENABLE_NEW_UI",
    EnableBetaFeatures = "ENABLE_BETA_FEATURES",
    EnableAnalytics = "ENABLE_ANALYTICS",
    EnableDarkMode = "ENABLE_DARK_MODE",
    EnableNotifications = "ENABLE_NOTIFICATIONS"
}

enum Environment {
    Development = "development",
    Staging = "staging",
    Production = "production"
}

enum LogLevel {
    Debug = 0,
    Info = 1,
    Warn = 2,
    Error = 3,
    Fatal = 4
}

interface AppConfig {
    environment: Environment;
    logLevel: LogLevel;
    enabledFeatures: FeatureFlag[];
    apiUrl: string;
    debugMode: boolean;
}

class ConfigManager {
    private config: AppConfig;
    
    constructor(environment: Environment) {
        this.config = this.loadConfig(environment);
    }
    
    private loadConfig(env: Environment): AppConfig {
        const baseConfig: Partial<AppConfig> = {
            environment: env,
            apiUrl: this.getApiUrl(env),
            debugMode: env === Environment.Development
        };
        
        switch (env) {
            case Environment.Development:
                return {
                    ...baseConfig,
                    logLevel: LogLevel.Debug,
                    enabledFeatures: [
                        FeatureFlag.EnableNewUI,
                        FeatureFlag.EnableBetaFeatures,
                        FeatureFlag.EnableAnalytics,
                        FeatureFlag.EnableDarkMode,
                        FeatureFlag.EnableNotifications
                    ]
                } as AppConfig;
                
            case Environment.Staging:
                return {
                    ...baseConfig,
                    logLevel: LogLevel.Info,
                    enabledFeatures: [
                        FeatureFlag.EnableNewUI,
                        FeatureFlag.EnableAnalytics,
                        FeatureFlag.EnableDarkMode
                    ]
                } as AppConfig;
                
            case Environment.Production:
                return {
                    ...baseConfig,
                    logLevel: LogLevel.Error,
                    enabledFeatures: [
                        FeatureFlag.EnableAnalytics
                    ]
                } as AppConfig;
        }
    }
    
    private getApiUrl(env: Environment): string {
        const urls: Record<Environment, string> = {
            [Environment.Development]: "http://localhost:3000/api",
            [Environment.Staging]: "https://api-staging.example.com",
            [Environment.Production]: "https://api.example.com"
        };
        return urls[env];
    }
    
    isFeatureEnabled(feature: FeatureFlag): boolean {
        return this.config.enabledFeatures.includes(feature);
    }
    
    shouldLog(level: LogLevel): boolean {
        return level >= this.config.logLevel;
    }
    
    getConfig(): Readonly<AppConfig> {
        return this.config;
    }
}

// Usage
const devConfig = new ConfigManager(Environment.Development);
console.log("=== Development Config ===");
console.log(`Environment: ${devConfig.getConfig().environment}`);
console.log(`API URL: ${devConfig.getConfig().apiUrl}`);
console.log(`Debug Mode: ${devConfig.getConfig().debugMode}`);
console.log(`Enabled Features: ${devConfig.getConfig().enabledFeatures.length}`);
console.log(`New UI Enabled: ${devConfig.isFeatureEnabled(FeatureFlag.EnableNewUI)}`);
// Expected Output:
// === Development Config ===
// Environment: development
// API URL: http://localhost:3000/api
// Debug Mode: true
// Enabled Features: 5
// New UI Enabled: true

const prodConfig = new ConfigManager(Environment.Production);
console.log("\n=== Production Config ===");
console.log(`Environment: ${prodConfig.getConfig().environment}`);
console.log(`API URL: ${prodConfig.getConfig().apiUrl}`);
console.log(`Debug Mode: ${prodConfig.getConfig().debugMode}`);
console.log(`Enabled Features: ${prodConfig.getConfig().enabledFeatures.length}`);
console.log(`New UI Enabled: ${prodConfig.isFeatureEnabled(FeatureFlag.EnableNewUI)}`);
console.log(`Analytics Enabled: ${prodConfig.isFeatureEnabled(FeatureFlag.EnableAnalytics)}`);
// Expected Output:
// === Production Config ===
// Environment: production
// API URL: https://api.example.com
// Debug Mode: false
// Enabled Features: 1
// New UI Enabled: false
// Analytics Enabled: true

// Log level checking
console.log(`\nShould log Debug in Production: ${prodConfig.shouldLog(LogLevel.Debug)}`);
// Expected Output: Should log Debug in Production: false

console.log(`Should log Error in Production: ${prodConfig.shouldLog(LogLevel.Error)}`);
// Expected Output: Should log Error in Production: true

// ============================================
// BONUS: Enum Reverse Mapping (Numeric Enums)
// ============================================

enum Direction {
    North = 0,
    East = 1,
    South = 2,
    West = 3
}

// Reverse mapping works with numeric enums
console.log(`\nDirection[0] = ${Direction[0]}`); // "North"
console.log(`Direction.North = ${Direction.North}`); // 0
console.log(`Direction["North"] = ${Direction["North"]}`); // 0

// This doesn't work with string enums
// enum StringDirection {
//     North = "NORTH"
// }
// Direction["NORTH"] // Error: doesn't exist
