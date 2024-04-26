import { Search, ProductRecord, CategoryRecord } from "@/components/Search";
import { faker } from "@faker-js/faker";

const uniqueCategories = new Set(["Games"]);
while (uniqueCategories.size < 10) {
  uniqueCategories.add(faker.commerce.department());
}

const categories: CategoryRecord[] = Array.from(uniqueCategories, (name) => {
  return {
    type: "category",
    name,
    description: faker.lorem.words(5),
  } as const;
});

const products: ProductRecord[] = Array.from({ length: 150 }, (_, index) => {
  return {
    type: "product",
    name: faker.commerce.productName(),
    description: faker.commerce.productDescription(),
    material: faker.commerce.productMaterial(),
    price: faker.commerce.price(),
    category: categories[index % 10].name,
  } as const;
});

export default function HomePage() {
  return <Search products={products} categories={categories} />;
}
