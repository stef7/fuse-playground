"use client";

import { useAsync } from "@/hooks/useAsync";
import { useDebounce } from "@/hooks/useDebounce";
import type { FuseGetFunction, FuseResult } from "fuse.js";
import Image from "next/image";
import React, { useMemo, useRef, useState } from "react";

export type ProductRecord<Leaf = string> = {
  type: "product";
  name: Leaf;
  description: Leaf;
  material: Leaf;
  price: Leaf;
  category: Leaf;
};
export type CategoryRecord<Leaf = string> = {
  type: "category";
  name: Leaf;
  description: Leaf;
};
export type SearchRecord<Leaf = string> = ProductRecord<Leaf> | CategoryRecord<Leaf>;

type SearchProps = {
  products: ProductRecord[];
  categories: CategoryRecord[];
};

const synonyms = {
  table: ["moisturiser", "moisturizer"],
  games: ["wicked"],
  electronic: ["automagic"],
} as const satisfies Record<Lowercase<string>, Lowercase<string>[]>;
const synonymMatchers = Object.keys(synonyms) as (keyof typeof synonyms)[];
const injectSynonyms = (input: string) => {
  for (const matcher of synonymMatchers)
    input = input.replace(new RegExp(`\\b(${matcher})\\b`, "ig"), ["$1", ...synonyms[matcher]].join("/"));
  return input;
};

const SearchResult: React.FC<FuseResult<SearchRecord>> = ({ item }) => {
  return (
    <div className="flex items-start gap-3">
      <Image
        src={`https://source.unsplash.com/random/200x200/?${item.name}`}
        alt={item.name}
        width="200"
        height="200"
        className="display w-20 h-20 aspect-square object-cover"
      />
      <div>
        <h2 className="text-xl">
          <span className="p-1 text-xs rounded bg-slate-600 text-white uppercase">{item.type}</span> {item.name}
        </h2>
        <p>{item.description}</p>
        {item.type === "product" && (
          <p>
            ${item.price} - {item.material} - {item.category}
          </p>
        )}
      </div>
    </div>
  );
};

export const Search: React.FC<SearchProps> = ({ products, categories }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const { value: Fuse } = useAsync(async () => (await import("fuse.js")).default, []);
  const fuse = useMemo(() => {
    if (!Fuse) return;

    const searchIndex = [...categories, ...products];
    console.debug({ synonyms, searchIndex });

    const getFn: FuseGetFunction<SearchRecord> = (obj, path) => {
      const value = Fuse.config.getFn(obj, path);
      return typeof value === "string" ? injectSynonyms(value) : value?.map(injectSynonyms);
    };

    const suggestions = new Fuse(searchIndex, {
      keys: [
        { name: "name", weight: 2 },
        { name: "type", weight: 0.5 },
      ],
      getFn,
      threshold: 0.8,
      useExtendedSearch: true,
    });

    const results = new Fuse(searchIndex, {
      keys: [
        { name: "name", weight: 2 },
        { name: "description", weight: 0.5 },
        { name: "material" },
        { name: "category" },
        {
          name: "ALL_VALUES",
          weight: 0.5,
          getFn: (item) =>
            ["name", "description", "material", "category"].flatMap((path) => getFn(item, path)).join(" "),
        },
        { name: "type", weight: 0.5 },
      ],
      getFn,
      distance: 300,
      threshold: 0.5,
      useExtendedSearch: true,
    });

    return { suggestions, results };
  }, [Fuse, categories, products]);

  const [inputValue, setInputValue] = useState("");
  const [inputValueDebounced, setInputValueDebounced] = useDebounce(inputValue, 500);

  const results = useMemo(() => fuse?.results?.search(inputValueDebounced), [fuse?.results, inputValueDebounced]);
  const suggestions = useMemo(
    () => fuse?.suggestions?.search(inputValueDebounced || { type: "category" }, { limit: 10 }),
    [fuse?.suggestions, inputValueDebounced],
  );

  return (
    <form onSubmit={(ev) => ev.preventDefault()} className="relative p-4">
      <input
        type="text"
        onChange={(event) => setInputValue(event.target.value)}
        value={inputValue}
        className="border-4 p-2 text-lg w-full sticky top-4"
        id="searchPattern"
        ref={inputRef}
      />

      <div className="flex flex-col md:flex-row gap-4">
        <ul className="flex-shrink-0 md:basis-80">
          {suggestions?.map((result) => {
            return (
              <li key={result.refIndex} className="mt-4">
                <button
                  onClick={() => {
                    setInputValue(result.item.name);
                    setInputValueDebounced(result.item.name);
                    inputRef.current?.focus();
                  }}
                  className="[text-align:inherit] underline"
                >
                  {result.item.name}
                </button>
              </li>
            );
          })}
        </ul>

        <ol className="flex-grow">
          {results?.map((result) => {
            return (
              <li key={result.refIndex} className="mt-4">
                <SearchResult {...result} />
              </li>
            );
          })}
        </ol>
      </div>
    </form>
  );
};
