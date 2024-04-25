"use client";

import { useAsync } from "@/hooks/useAsync";
import { useDebounce } from "@/hooks/useDebounce";
import type { FuseResult } from "fuse.js";
import React, { useCallback, useEffect, useMemo, useState } from "react";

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
const withSynonyms = (input: string) => {
  for (const matcher of synonymMatchers) {
    input = input.replace(new RegExp(`\\b${matcher}\\b`, "gi"), ["$1", ...synonyms[matcher]].join("/"));
  }
  return input;
};

const SearchResult: React.FC<FuseResult<SearchRecord>> = ({ item }) => {
  return (
    <>
      <h2 className="text-lg">
        <span className="p-1 text-xs rounded bg-slate-600 text-white uppercase">{item.type}</span> {item.name}
      </h2>
      {item.type === "product" && (
        <>
          <p>{item.description}</p>
          <p>
            ${item.price} - {item.material} - {item.category}
          </p>
        </>
      )}
    </>
  );
};

export const Search: React.FC<SearchProps> = ({ products, categories }) => {
  const [focusedOnce, setFocusedOnce] = useState<boolean>();

  const searchIndex = useMemo(() => [...products, ...categories], [products, categories]);
  useEffect(() => console.debug({ searchIndex, synonyms }), [searchIndex]);

  const fuse = useAsync(async () => (focusedOnce ? import("fuse.js") : undefined), [focusedOnce]);
  const fuseSuggestions = useMemo(() => {
    if (!fuse.value?.default) return;
    return new fuse.value.default(searchIndex, {
      keys: [{ name: "name", getFn: (item) => withSynonyms(item.name) }],
      ignoreLocation: true,
      threshold: 0.6,
      useExtendedSearch: true,
    });
  }, [fuse.value?.default, searchIndex]);
  const fuseSearch = useMemo(() => {
    if (!fuse.value?.default) return;
    return new fuse.value.default(searchIndex, {
      keys: [
        { name: "name", weight: 2, getFn: (item) => withSynonyms(item.name) },
        { name: "ALL_VALUES", getFn: (item) => withSynonyms(Object.values(item).join(" ")) },
        { name: "type", weight: 0.5 },
      ],
      ignoreLocation: true,
      threshold: 0.25,
      useExtendedSearch: true,
    });
  }, [fuse.value?.default, searchIndex]);

  const [inputValue, setInputValue] = useState("");
  const inputValueDebounced = useDebounce(inputValue, 100);

  const searchResults = useMemo(() => fuseSearch?.search(inputValueDebounced), [fuseSearch, inputValueDebounced]);

  const suggestions = useMemo(
    () => fuseSuggestions?.search(inputValueDebounced),
    [fuseSuggestions, inputValueDebounced],
  );
  const remainingLength = 10 - (suggestions?.length ?? 0);

  return (
    <form onSubmit={(ev) => ev.preventDefault()} className="relative p-4">
      <input
        type="text"
        onFocus={focusedOnce ? undefined : () => setFocusedOnce(true)}
        onChange={(event) => setInputValue(event.target.value)}
        value={inputValue}
        className="border-4 p-2 text-lg w-96 max-w-full sticky top-4"
        id="searchPattern"
      />

      <ul>
        {[
          ...(suggestions ?? []),
          ...(remainingLength > 0
            ? categories
                .flatMap((item) =>
                  !suggestions?.some((r) => r.item === item) ? [{ item, refIndex: searchIndex.indexOf(item) }] : [],
                )
                .slice(0 - remainingLength)
            : []),
        ]
          .slice(0, 10)
          .map((result) => {
            return (
              <li key={result.refIndex} className="mt-4">
                <button
                  onClick={() => {
                    setInputValue(result.item.name);
                    setFocusedOnce(true);
                  }}
                >
                  {result.item.name}
                </button>
              </li>
            );
          })}
      </ul>

      <ol>
        {searchResults?.map((result) => {
          return (
            <li key={result.refIndex} className="mt-4">
              <SearchResult {...result} />
            </li>
          );
        })}
      </ol>
    </form>
  );
};
