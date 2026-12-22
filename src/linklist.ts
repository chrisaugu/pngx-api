type TUser = {
  id: number;
  name: string;
  email: string;
  age?: number;
};

type ReadonlyUser = {
  readonly [P in keyof TUser]: TUser[P];
};

const readonlyUser: ReadonlyUser = {
  id: 0,
  name: "",
  email: "",
};

type Person = {
  firstName: string;
  lastName: string;
};

type PrefixedPerson = {
  [P in keyof Person as `person${Capitalize<string & P>}`]: Person[P];
};

const person: PrefixedPerson = {
  personFirstName: "Jane",
  personLastName: "Doe",
};

type PartialUser = {
  [P in keyof TUser]?: TUser[P];
};

type Product = {
  name: string;
  price: number;
  inStock: boolean;
};

type NullableProduct = {
  [P in keyof Product]: Product[P] | null;
};

const product: NullableProduct = {
  name: "Laptop",
  price: null,
  inStock: true,
};

type RequiredUser = Required<TUser>;

const requiredUser: RequiredUser = {
  id: 0,
  email: "dd",
  name: "John",
  age: 20,
};

console.log(requiredUser);

// interface RecursiveInterface {
//     value: unknown;
//     next?: RecursiveInterface;
// }

interface ListNode {
  value: unknown;
  next?: ListNode;
}
const node1: ListNode = { value: 1 };
const node2: ListNode = { value: 2, next: node1 };

// type RecursiveType = {
//   value: any;
//   children?: RecursiveType[];
// };

type TreeNode = {
  value: string;
  children?: TreeNode[];
};

const tree: TreeNode = {
  value: "root",
  children: [
    {
      value: "child1",
      children: [
        {
          value: "grandchild1",
        },
      ],
    },
    {
      value: "child2",
    },
  ],
};

interface RecursiveGenericInterface<T> {
  value: T;
  next?: RecursiveGenericInterface<T>;
}

interface GenericListNode<T> {
  value: T;
  next?: GenericListNode<T>;
}

const node3: GenericListNode<number> = {
  value: 123,
};

const node4: GenericListNode<number> = {
  value: 456,
  next: node3,
};

type RecursiveFunction = () => RecursiveFunction | null;

const recursiveFunction: RecursiveFunction = () => {
  const stopCondition = true;
  return stopCondition ? null : recursiveFunction;
};

function logMethod(target: Function, context: ClassMethodDecoratorContext) {
  const methodName = String(context.name);

  return function (this: any, ...args: any[]) {
    console.log(`${methodName} starts`);
    const result = target.apply(this, args);
    console.log(`${methodName} ends`);
    return result;
  };
}

function AddVersion<T extends { new (...args: any[]): {} }>(constructor: T) {
  return class extends constructor {
    version = "1.0";
  };
}
function log(prefix: string) {
  return function (target: Function, context: ClassMethodDecoratorContext) {
    const methodName = String(context.name);

    return function (this: any, ...args: any[]) {
      console.log(`${prefix} ${methodName}`);
      return target.apply(this, args);
    };
  };
}

@AddVersion
class User {
  declare version: string;

  constructor(public name: string) {}

  @log("Calling:")
  @logMethod
  welcome() {
    console.log(`Hello, ${this.name}!`);
  }
}

const user = new User("Alen");
user.welcome();
console.log(user.name);
console.log(user.version);

type CheckNum<T> = T extends number ? T : never;

type NumbersOnly<T extends unknown[]> = {
  [K in keyof T]: CheckNum<T[K]>;
};

const numbers: NumbersOnly<[4, 5, 6, 8]> = [4, 5, 6, 8];
