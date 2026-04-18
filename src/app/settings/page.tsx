"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  Key,
  Save,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useApiKeys, type ApiKeys } from "@/lib/hooks/use-api-keys";
import { useToast } from "@/components/ui/toast";

type Provider = {
  key: keyof ApiKeys;
  label: string;
  placeholder: string;
  href: string;
  hrefLabel: string;
  sponsored?: boolean;
  note: string;
};

const PROVIDERS: Provider[] = [
  {
    key: "databricksHost",
    label: "Databricks workspace URL",
    placeholder: "https://dbc-xxxx.cloud.databricks.com",
    href: "https://www.databricks.com/try-databricks",
    hrefLabel: "Sign up for the Databricks free trial",
    sponsored: true,
    note: "Sponsored by the hackathon — leave blank for demo mode. Host only; we never call admin APIs.",
  },
  {
    key: "databricksToken",
    label: "Databricks personal access token",
    placeholder: "dapi...",
    href: "https://docs.databricks.com/en/dev-tools/auth/pat.html",
    hrefLabel: "How to create a PAT",
    sponsored: true,
    note: "Used only from your browser to query Model Serving + Vector Search endpoints. Never leaves your device.",
  },
  {
    key: "sarvam",
    label: "Sarvam AI API key",
    placeholder: "sarvam_...",
    href: "https://dashboard.sarvam.ai/",
    hrefLabel: "Get a free Sarvam key",
    note: "Used for Sarvam-M chat completions (and optionally Shuka ASR + Bulbul TTS for voice mode).",
  },
  {
    key: "openai",
    label: "OpenAI API key (for the GPT-4o baseline only)",
    placeholder: "sk-...",
    href: "https://platform.openai.com/api-keys",
    hrefLabel: "Get an OpenAI key",
    note: "Only used as a baseline in the BhashaBench scoreboard — at most ~200 calls per run.",
  },
];

export default function SettingsPage() {
  const { keys, setKeys, clear, loaded } = useApiKeys();
  const [draft, setDraft] = useState<ApiKeys>(keys);
  const [show, setShow] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  useEffect(() => {
    if (loaded) setDraft(keys);
  }, [keys, loaded]);

  const save = () => {
    setKeys(draft);
    toast({ variant: "success", title: "API keys saved", description: "Stored in localStorage on this device only." });
  };

  const onClear = () => {
    clear();
    setDraft({ sarvam: "", openai: "", databricksHost: "", databricksToken: "" });
    toast({ title: "API keys cleared" });
  };

  return (
    <div className="container py-10 max-w-3xl space-y-6">
      <div>
        <Badge variant="saffron" className="mb-2 gap-1">
          <Key className="h-3 w-3" /> Bring-your-own keys
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Paste your own API keys to route synthesis through the live models.
          Everything is stored in <code>localStorage</code> under{" "}
          <code>ayurveda_copilot_bharat_api_keys</code> — keys are sent as{" "}
          <code>x-user-*</code> headers with each request, never logged on the
          server, never committed to git, never shared across devices.
        </p>
      </div>

      <Card className="border-saffron-200 bg-saffron-50/50">
        <CardContent className="pt-5 text-sm text-amber-900 space-y-1">
          <div className="font-semibold flex items-center gap-1">
            <Check className="h-4 w-4" /> Demo mode works without keys
          </div>
          <p className="text-xs">
            The agent, retrieval corpus, and scoreboard are all pre-seeded so
            the product is fully functional with zero credentials. Add a key
            only if you want to re-route synthesis to live Sarvam-M or compare
            against a live GPT-4o baseline.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {PROVIDERS.map((p) => (
          <Card key={p.key}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle className="text-sm flex items-center gap-2">
                    {p.label}
                    {p.sponsored && (
                      <Badge variant="neem" className="text-[10px]">
                        hackathon sponsored
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription className="text-xs mt-1">
                    {p.note}
                  </CardDescription>
                </div>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-saffron-700 hover:underline inline-flex items-center gap-1"
                >
                  {p.hrefLabel} <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Input
                  type={show[p.key] ? "text" : "password"}
                  value={(draft[p.key] as string) ?? ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, [p.key]: e.target.value }))
                  }
                  placeholder={p.placeholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={show[p.key] ? "Hide" : "Show"}
                  onClick={() =>
                    setShow((s) => ({ ...s, [p.key]: !s[p.key] }))
                  }
                >
                  {show[p.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground">
            Prefer a tour without keys? The{" "}
            <Link href="/consult" className="underline">
              consult
            </Link>{" "}
            and{" "}
            <Link href="/scoreboard" className="underline">
              scoreboard
            </Link>{" "}
            are fully interactive in demo mode.
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClear}>
              <Trash2 className="h-4 w-4" /> Clear
            </Button>
            <Button size="sm" onClick={save}>
              <Save className="h-4 w-4" /> Save keys
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
