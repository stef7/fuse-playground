import { Search, ProductRecord, CategoryRecord } from "@/components/Search";
import { faker } from "@faker-js/faker";

const products: ProductRecord[] = Array.from({ length: 100 }, () => {
  return {
    type: "product",
    name: faker.commerce.productName(),
    description: faker.commerce.productDescription(),
    material: faker.commerce.productMaterial(),
    price: faker.commerce.price(),
    category: faker.commerce.department(),
  } as const;
});
const categories: CategoryRecord[] = Array.from({ length: 10 }, (_, index) => {
  return {
    type: "category",
    name: !index ? "Games" : faker.commerce.department(),
    description: faker.lorem.words(5),
  } as const;
});

export default function HomePage() {
  return <Search products={products} categories={categories} />;
}
