"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SearchIcon, X } from "lucide-react";
import { IEnvironment } from "@/models/Environments";
import { useRouter } from "next/navigation";
import clsx from "clsx";

const Search = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<IEnvironment[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [recentEnvIds, setRecentEnvIds] = useState<string[]>([]);
  const [recentEnvs, setRecentEnvs] = useState<IEnvironment[]>([]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.trim()) fetchResults(query.trim());
      else setResults([]);
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [query]);

  const fetchResults = async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data);
      setHighlightedIndex(-1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setTimeout(() => setFocused(false), 100);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      setHighlightedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      setHighlightedIndex((prev) =>
        prev <= 0 ? results.length - 1 : prev - 1,
      );
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      handleSelect(results[highlightedIndex]);
    }
  };

  const handleSelect = (env: IEnvironment) => {
    router.push(`/manage/${env._id}`);
    setFocused(false);
    setQuery("");
    setResults([]);
    const stored = JSON.parse(localStorage.getItem("recentEnvs") || "[]");
    const updated = [
      env._id,
      ...stored.filter((id: string) => id !== env._id),
    ].slice(0, 5);
    localStorage.setItem("recentEnvs", JSON.stringify(updated));
  };

  const highlightMatch = (text: string) => {
    const index = text.toLowerCase().indexOf(query.toLowerCase());
    if (index === -1) return text;
    return (
      <>
        {text.slice(0, index)}
        <span className="font-semibold text-primary">
          {text.slice(index, index + query.length)}
        </span>
        {text.slice(index + query.length)}
      </>
    );
  };

  const handleFocus = async () => {
    setFocused(true);
    if (query.trim() === "") {
      const stored = JSON.parse(localStorage.getItem("recentEnvs") || "[]");
      setRecentEnvIds(stored);
      if (stored.length) {
        const res = await fetch("/api/getEnvironments");
        const data: IEnvironment[] = await res.json();
        const recent = data.filter((env) => stored.includes(env._id));
        const ordered = stored
          .map((id: string) => recent.find((env) => env._id === id))
          .filter(Boolean) as IEnvironment[];
        setRecentEnvs(ordered);
      }
    }

    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setDropdownStyle({
        position: "absolute",
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        zIndex: 9999,
      });
    }
  };

  const dropdown = (
    <div
      style={dropdownStyle}
      className="min-w-[320px] rounded-xl border bg-white shadow-xl dark:border-dark-4 dark:bg-dark-3"
    >
      {loading ? (
        <p className="px-4 py-3 text-sm text-gray-500">Loading...</p>
      ) : query && results.length > 0 ? (
        <ul>
          {results.map((env, i) => (
            <li
              key={(env._id as any).toString()}
              onMouseDown={() => handleSelect(env)}
              className={clsx(
                "cursor-pointer px-4 py-2 transition-colors",
                i === highlightedIndex
                  ? "bg-gray-100 dark:bg-dark-2"
                  : "hover:bg-gray-100 dark:hover:bg-dark-2",
              )}
              onMouseEnter={() => setHighlightedIndex(i)}
            >
              <p className="text-sm font-medium text-dark dark:text-white">
                {highlightMatch(env.name)}
              </p>
              <p className="text-xs text-gray-500">{env.networkName}</p>
            </li>
          ))}
        </ul>
      ) : query === "" && recentEnvs.length > 0 ? (
        <div>
          <p className="px-4 pb-1 pt-3 text-xs uppercase text-gray-400">
            Recent Searches
          </p>
          <ul>
            {recentEnvs.map((env) => (
              <li
                key={(env._id as any).toString()}
                onMouseDown={() => handleSelect(env)}
                className="cursor-pointer px-4 py-2 hover:bg-gray-100 dark:hover:bg-dark-2"
              >
                <p className="text-sm font-medium">{env.name}</p>
                <p className="text-xs text-gray-500">{env.networkName}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="px-4 py-3 text-sm text-gray-500">No results found.</p>
      )}
    </div>
  );

  return (
    <div ref={ref} className="relative w-full max-w-[320px]">
      <div
        className={clsx(
          "flex items-center gap-2 rounded-full border bg-gray-2 px-5 py-3 dark:border-dark-3 dark:bg-dark-2",
          focused
            ? "border-primary ring-2 ring-primary/20"
            : "border-gray-3 hover:border-gray-4",
        )}
      >
        <SearchIcon className="text-gray-500 dark:text-dark-6" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          placeholder="Search environments..."
          className="w-full bg-transparent text-sm text-dark outline-none dark:text-white"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="text-gray-400 transition hover:text-red-500"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {focused && typeof window !== "undefined"
        ? createPortal(dropdown, document.getElementById("portal-root")!)
        : null}
    </div>
  );
};

export default Search;
