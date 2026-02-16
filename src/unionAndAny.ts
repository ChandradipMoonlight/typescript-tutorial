// union and any type

// union type is a type that can be one of several types
// for example:
// let age: number | string = 29;
// age can be a number or a string
// we can also use the | operator to combine multiple types
// for example:
// let status: "active" | "inactive" | "pending" = "active";
// status can be "active", "inactive", or "pending"
// we can also use the | operator to combine multiple types
// for example:
// let status: "active" | "inactive" | "pending" = "active";
// status can be "active", "inactive", or "pending"
// we can also use the | operator to combine multiple types



let age: number | string = 29;
age = "29";
age = 29;

let name: string | number = "Chandradip";
name = 29;
name = "Chandradip";

let isActive: boolean | string = true;
isActive = "true";
isActive = true;

let status: "active" | "inactive" | "pending" = "active";

status = "inactive";
status = "pending";
status = "active";

console.log(status);

// any type is a type that can be any type
// for example:
// let age: any = 29;
// age can be any type

let num : any = 29;
num = "29";
num = true;
num = [1, 2, 3];
num = { name: "Chandradip", age: 29 };
num = () => {
    return "Hello, World!";
};

console.log(num);


// optional type is a type that can be undefined


let orders : string[] = ["1", "2", "3"];

let currentOrder: string | undefined; // undefined is a value that is not defined

for(const order of orders) {
    if(order === "1") {
        currentOrder = order;
        break;
    }
}

console.log(currentOrder); // it can give error that variable is being used before being assigned if we not use undefined type