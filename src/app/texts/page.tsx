"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Filter, Search, Sparkles } from "lucide-react";
import { CORPUS, allSubdomains, type Subdomain } from "@/data/corpus";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ALL_SOURCES = Array.from(new Set(CORPUS.map((c) => c.source.split("·")[0].trim())));

export default function TextsPage() {
  const [query, setQuery] = useState("");
  const [sd, setSd] = useState<Subdomain | "All">("All");
  const [src, setSrc] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CORPUS.filter((c) => {
      if (sd !== "All" && c.subdomain !== sd) return false;
      const srcShort = c.source.split("·")[0].trim();
      if (src !== "All" && srcShort !== src) return false;
      if (!q) return true;
      const hay = [c.english, c.hindi ?? "", c.sanskrit ?? "", c.source, ...c.keywords]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, sd, src]);

  return (
    <div className="container py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="saffron" className="mb-2 gap-1">
            <BookOpen className="h-3 w-3" /> Ayurvedic corpus · {CORPUS.length} chunks
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">
            Classical texts · AYUSH formularies · shāstra references
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            The exact index the agent retrieves against. Every chunk is tagged
            with subdomain, source (Samhitā + section), and keyword set — the
            same schema we keep in the Databricks{" "}
            <code>ayurveda.texts.chunks</code> Delta table.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/consult">
            <Sparkles className="h-4 w-4" /> Try the consult
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[220px] relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search text, keyword, or source…"
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={sd}
                onChange={(e) => setSd(e.target.value as Subdomain | "All")}
                className="h-10 rounded-md border bg-background px-3 text-sm"
              >
                <option value="All">All subdomains</option>
                {allSubdomains().map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={src}
                onChange={(e) => setSrc(e.target.value)}
                className="h-10 rounded-md border bg-background px-3 text-sm"
              >
                <option value="All">All sources</option>
                {ALL_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((c) => (
          <Card key={c.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm text-saffron-800">
                  {c.source}
                </CardTitle>
                <Badge variant="neem" className="text-[10px]">
                  {c.subdomain}
                </Badge>
              </div>
              <CardDescription className="text-[11px] font-mono">
                id: {c.id}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {c.sanskrit && (
                <div className="paper rounded-md p-3">
                  <p className="font-devanagari text-amber-900 leading-relaxed">
                    {c.sanskrit}
                  </p>
                </div>
              )}
              {c.hindi && (
                <p className="font-devanagari text-sm leading-relaxed">
                  {c.hindi}
                </p>
              )}
              <p className="text-sm text-muted-foreground leading-relaxed">
                {c.english}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {c.keywords.slice(0, 6).map((k) => (
                  <span
                    key={k}
                    className={cn(
                      "chip text-[10px]",
                      /[\u0900-\u097F]/.test(k) && "font-devanagari"
                    )}
                  >
                    {k}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            No passages match your filter. Try clearing the search.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
