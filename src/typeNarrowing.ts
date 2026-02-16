/**
 * Type Narrowing is a process of narrowing down the type of a variable based on the value of the variable.
 */

function typeNarrowing(value: string | number) : string {
    if(typeof value === "string") {
        return value.toUpperCase();
    } else {
        return value.toString();
    }
}

console.log(typeNarrowing("hello")); // "HELLO"
console.log(typeNarrowing(123)); // "123"


/**
 * 
 * Union types are a way to combine multiple types into a single type.
 * For example:
 * let age: number | string = 29;
 * age can be a number or a string
 * we can also use the | operator to combine multiple types
 * for example:
 * let status: "active" | "inactive" | "pending" = "active";
 * status can be "active", "inactive", or "pending"
 * we can also use the | operator to combine multiple types
 */

// exahustive check
/**
 * Exahustive check is a way to check if all the possible values of a type are covered.
 * For example:
 * let size: "small" | "medium" | "large" = "small";
 * size can be "small", "medium", or "large"
 * we can also use the | operator to combine multiple types
 * for example:
 * let status: "active" | "inactive" | "pending" = "active";
 * status can be "active", "inactive", or "pending"
 */

function typeNarrowing2(size : "small" | "medium" | "large") : string {
    if(size === "small") {
        return "small";
    } else if(size === "medium") {
        return "medium";
    } else {
        return "large";
    }
}

console.log(typeNarrowing2("small")); // "small"
console.log(typeNarrowing2("medium")); // "medium"
console.log(typeNarrowing2("large")); // "large"


// truthiness narrowing
/**
 * Truthiness narrowing is a way to narrow down the type of a variable based on the truthiness of the value.
 * For example:
 * let value: string | number = "hello";
 * value can be a string or a number
 * we can also use the | operator to combine multiple types
 * for example:
 * let status: "active" | "inactive" | "pending" = "active";
 * status can be "active", "inactive", or "pending"
 */

function truthinessNarrowing(value?: string | number) {
    if(value) {
        return value.toString();
    }
    return "No value";  // this is the default value if the value is not provided
}

console.log(truthinessNarrowing("hello")); // "hello"
console.log(truthinessNarrowing(123)); // "123"
console.log(truthinessNarrowing()); // "No value"


// equality narrowing
/**
 * Equality narrowing is a way to narrow down the type of a variable based on the equality of the value.
 * For example:
 * let value: string | number = "hello";
 * value can be a string or a number
 * we can also use the | operator to combine multiple types
 * for example:
 * let status: "active" | "inactive" | "pending" = "active";
 * status can be "active", "inactive", or "pending"
 */

function equalityNarrowing(value: string | number) {
    if(value === "hello") {
        return "hello";
    } else {
        return value.toString();
    }
}

console.log(equalityNarrowing("hello")); // "hello"
console.log(equalityNarrowing(123)); // "123"