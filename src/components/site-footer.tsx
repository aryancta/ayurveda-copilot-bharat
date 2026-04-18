import Link from "next/link";
import { Leaf } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-secondary/40 mt-24">
      <div className="container py-10 grid gap-8 md:grid-cols-4 text-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="flex h-7 w-7 items-center justify-center rounded bg-gradient-to-br from-saffron-500 to-haldi-500 text-white">
              <Leaf className="h-4 w-4" />
            </span>
            <span className="font-semibold">Ayurveda Copilot Bharat</span>
          </div>
          <p className="text-muted-foreground">
            Grounded bilingual Ayurveda consultations — built on Databricks,
            verified on BhashaBench-Ayurveda.
          </p>
        </div>
        <div>
          <div className="font-semibold mb-2">Product</div>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link href="/consult" className="hover:text-foreground">Consult</Link></li>
            <li><Link href="/scoreboard" className="hover:text-foreground">BhashaBench scoreboard</Link></li>
            <li><Link href="/texts" className="hover:text-foreground">Corpus browser</Link></li>
            <li><Link href="/settings" className="hover:text-foreground">Settings</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">Architecture</div>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link href="/architecture" className="hover:text-foreground">Databricks stack</Link></li>
            <li><Link href="/architecture#agent" className="hover:text-foreground">Agent Framework trace</Link></li>
            <li><Link href="/architecture#mlflow" className="hover:text-foreground">MLflow 3 tracking</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">Safety</div>
          <p className="text-xs text-muted-foreground">
            Educational reference only. Every clinical action should be
            confirmed with a registered AYUSH practitioner.
          </p>
        </div>
      </div>
      <div className="border-t border-border/60 py-4">
        <div className="container text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-3">
          <span>
            © {new Date().getFullYear()} Ayurveda Copilot Bharat · Bharat Bricks Hacks 2026 · IIT Indore
          </span>
          <span>Built with Databricks Mosaic AI · Sarvam-M · MLflow 3</span>
        </div>
      </div>
    </footer>
  );
}
