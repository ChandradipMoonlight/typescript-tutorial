/**
 * ============================================
 * CONCEPT: Enums in TypeScript
 * ============================================
 * 
 * Enums allow you to define a set of named constants.
 * TypeScript supports:
 * - Numeric enums
 * - String enums
 * - Heterogeneous enums
 * - Const enums
 * 
 * WHY IT MATTERS:
 * - Type safety for constants
 * - Better code readability
 * - Prevents magic strings/numbers
 * - Autocomplete support
 * 
 * REAL-WORLD USAGE:
 * - Status codes
 * - User roles
 * - API endpoints
 * - Configuration values
 */

// ============================================
// EXAMPLE 1: Order Management System with Enums
// ============================================
// Real-world scenario: E-commerce order status tracking

// Numeric enum (default)
enum OrderStatus {
    Pending,      // 0
    Processing,   // 1
    Shipped,      // 2
    Delivered,    // 3
    Cancelled,    // 4
    Refunded      // 5
}

// String enum (more readable and debuggable)
enum PaymentMethod {
    CreditCard = "CREDIT_CARD",
    DebitCard = "DEBIT_CARD",
    PayPal = "PAYPAL",
    BankTransfer = "BANK_TRANSFER",
    Cash = "CASH"
}

// Enum with custom numeric values
enum Priority {
    Low = 1,
    Medium = 2,
    High = 3,
    Urgent = 4
}

interface Order {
    id: string;
    customerId: string;
    total: number;
    status: OrderStatus;
    paymentMethod: PaymentMethod;
    priority: Priority;
    createdAt: Date;
}

class OrderManager {
    private orders: Order[] = [];
    
    createOrder(
        customerId: string,
        total: number,
        paymentMethod: PaymentMethod,
        priority: Priority = Priority.Medium
    ): Order {
        const order: Order = {
            id: `ORD-${Date.now()}`,
            customerId,
            total,
            status: OrderStatus.Pending,
            paymentMethod,
            priority,
            createdAt: new Date()
        };
        
        this.orders.push(order);
        console.log(`Created order ${order.id} with status: ${OrderStatus[order.status]}`);
        return order;
    }
    
    updateOrderStatus(orderId: string, newStatus: OrderStatus): boolean {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) {
            console.log(`Order ${orderId} not found`);
            return false;
        }
        
        // Validate status transition
        if (!this.isValidStatusTransition(order.status, newStatus)) {
            console.log(`Invalid status transition from ${OrderStatus[order.status]} to ${OrderStatus[newStatus]}`);
            return false;
        }
        
        order.status = newStatus;
        console.log(`Order ${orderId} status updated to: ${OrderStatus[newStatus]}`);
        return true;
    }
    
    private isValidStatusTransition(current: OrderStatus, next: OrderStatus): boolean {
        // Define valid transitions
        const validTransitions: Record<OrderStatus, OrderStatus[]> = {
            [OrderStatus.Pending]: [OrderStatus.Processing, OrderStatus.Cancelled],
            [OrderStatus.Processing]: [OrderStatus.Shipped, OrderStatus.Cancelled],
            [OrderStatus.Shipped]: [OrderStatus.Delivered],
            [OrderStatus.Delivered]: [OrderStatus.Refunded],
            [OrderStatus.Cancelled]: [],
            [OrderStatus.Refunded]: []
        };
        
        return validTransitions[current].includes(next);
    }
    
    getOrdersByStatus(status: OrderStatus): Order[] {
        return this.orders.filter(o => o.status === status);
    }
    
    getOrdersByPaymentMethod(method: PaymentMethod): Order[] {
        return this.orders.filter(o => o.paymentMethod === method);
    }
    
    getHighPriorityOrders(): Order[] {
        return this.orders.filter(o => o.priority >= Priority.High);
    }
    
    getStatusName(status: OrderStatus): string {
        return OrderStatus[status];
    }
}

// Usage
const orderManager = new OrderManager();

// Create orders with different payment methods and priorities
const order1 = orderManager.createOrder(
    "CUST-001",
    299.99,
    PaymentMethod.CreditCard,
    Priority.High
);
// Expected Output: Created order ORD-1705324800000 with status: Pending

const order2 = orderManager.createOrder(
    "CUST-002",
    149.99,
    PaymentMethod.PayPal,
    Priority.Low
);

// Update order status
orderManager.updateOrderStatus(order1.id, OrderStatus.Processing);
// Expected Output: Order ORD-1705324800000 status updated to: Processing

orderManager.updateOrderStatus(order1.id, OrderStatus.Shipped);
// Expected Output: Order ORD-1705324800000 status updated to: Shipped

orderManager.updateOrderStatus(order1.id, OrderStatus.Delivered);
// Expected Output: Order ORD-1705324800000 status updated to: Delivered

// Try invalid transition
orderManager.updateOrderStatus(order1.id, OrderStatus.Pending);
// Expected Output: Invalid status transition from Delivered to Pending

// Get orders by status
const pendingOrders = orderManager.getOrdersByStatus(OrderStatus.Pending);
console.log(`\nPending orders: ${pendingOrders.length}`);
// Expected Output: Pending orders: 1

// Get orders by payment method
const creditCardOrders = orderManager.getOrdersByPaymentMethod(PaymentMethod.CreditCard);
console.log(`Credit card orders: ${creditCardOrders.length}`);
// Expected Output: Credit card orders: 1

// Get high priority orders
const highPriorityOrders = orderManager.getHighPriorityOrders();
console.log(`High priority orders: ${highPriorityOrders.length}`);
// Expected Output: High priority orders: 1

// ============================================
// EXAMPLE 2: User Role and Permission System
// ============================================
// Real-world scenario: Role-based access control

enum UserRole {
    Guest = "GUEST",
    User = "USER",
    Moderator = "MODERATOR",
    Admin = "ADMIN",
    SuperAdmin = "SUPER_ADMIN"
}

enum Permission {
    Read = "READ",
    Write = "WRITE",
    Delete = "DELETE",
    ManageUsers = "MANAGE_USERS",
    ManageContent = "MANAGE_CONTENT",
    SystemConfig = "SYSTEM_CONFIG"
}

// Map roles to permissions
const rolePermissions: Record<UserRole, Permission[]> = {
    [UserRole.Guest]: [Permission.Read],
    [UserRole.User]: [Permission.Read, Permission.Write],
    [UserRole.Moderator]: [Permission.Read, Permission.Write, Permission.Delete, Permission.ManageContent],
    [UserRole.Admin]: [
        Permission.Read,
        Permission.Write,
        Permission.Delete,
        Permission.ManageUsers,
        Permission.ManageContent
    ],
    [UserRole.SuperAdmin]: [
        Permission.Read,
        Permission.Write,
        Permission.Delete,
        Permission.ManageUsers,
        Permission.ManageContent,
        Permission.SystemConfig
    ]
};

interface User {
    id: string;
    username: string;
    email: string;
    role: UserRole;
}

class PermissionManager {
    hasPermission(user: User, permission: Permission): boolean {
        const userPermissions = rolePermissions[user.role];
        return userPermissions.includes(permission);
    }
    
    canAccess(user: User, requiredPermission: Permission): boolean {
        if (this.hasPermission(user, requiredPermission)) {
            console.log(`✅ ${user.username} (${user.role}) has permission: ${requiredPermission}`);
            return true;
        } else {
            console.log(`❌ ${user.username} (${user.role}) lacks permission: ${requiredPermission}`);
            return false;
        }
    }
    
    getRoleHierarchy(role: UserRole): number {
        const hierarchy: Record<UserRole, number> = {
            [UserRole.Guest]: 0,
            [UserRole.User]: 1,
            [UserRole.Moderator]: 2,
            [UserRole.Admin]: 3,
            [UserRole.SuperAdmin]: 4
        };
        return hierarchy[role];
    }
    
    canManageUser(manager: User, target: User): boolean {
        const managerLevel = this.getRoleHierarchy(manager.role);
        const targetLevel = this.getRoleHierarchy(target.role);
        return managerLevel > targetLevel;
    }
}

// Usage
const permissionManager = new PermissionManager();

const guest: User = {
    id: "1",
    username: "guest_user",
    email: "guest@example.com",
    role: UserRole.Guest
};

const regularUser: User = {
    id: "2",
    username: "john_doe",
    email: "john@example.com",
    role: UserRole.User
};

const admin: User = {
    id: "3",
    username: "admin_user",
    email: "admin@example.com",
    role: UserRole.Admin
};

const superAdmin: User = {
    id: "4",
    username: "super_admin",
    email: "superadmin@example.com",
    role: UserRole.SuperAdmin
};

// Check permissions
permissionManager.canAccess(guest, Permission.Read);
// Expected Output: ✅ guest_user (GUEST) has permission: READ

permissionManager.canAccess(guest, Permission.Write);
// Expected Output: ❌ guest_user (GUEST) lacks permission: WRITE

permissionManager.canAccess(regularUser, Permission.Write);
// Expected Output: ✅ john_doe (USER) has permission: WRITE

permissionManager.canAccess(admin, Permission.ManageUsers);
// Expected Output: ✅ admin_user (ADMIN) has permission: MANAGE_USERS

permissionManager.canAccess(admin, Permission.SystemConfig);
// Expected Output: ❌ admin_user (ADMIN) lacks permission: SYSTEM_CONFIG

permissionManager.canAccess(superAdmin, Permission.SystemConfig);
// Expected Output: ✅ super_admin (SUPER_ADMIN) has permission: SYSTEM_CONFIG

// Check if user can manage another user
console.log(`\nCan admin manage regular user: ${permissionManager.canManageUser(admin, regularUser)}`);
// Expected Output: Can admin manage regular user: true

console.log(`Can regular user manage admin: ${permissionManager.canManageUser(regularUser, admin)}`);
// Expected Output: Can regular user manage admin: false
