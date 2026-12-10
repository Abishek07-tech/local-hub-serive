import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function PublicHomePage() {
  return (
    <main>
      <section className="border-b border-border bg-surface py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <Badge variant="primary">Coimbatore, Tamil Nadu</Badge>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Find a home. Find trusted services.{" "}
            <span className="text-primary">Manage your living.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
            Transparent rental costs, verified property listings, and reliable local professionals
            — unified in one local-living platform.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/properties">
              <Button size="lg">Browse Properties</Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg">
                Create Free Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <Badge variant="primary">Pillar 1</Badge>
            <h2 className="mt-3 text-xl font-semibold text-foreground">Find a Place</h2>
            <p className="mt-2 text-sm text-muted">
              Search Coimbatore rentals by locality and budget with full upfront breakdowns of
              monthly rent, deposit, maintenance, and brokerage.
            </p>
          </Card>
          <Card>
            <Badge variant="success">Pillar 2</Badge>
            <h2 className="mt-3 text-xl font-semibold text-foreground">Find a Professional</h2>
            <p className="mt-2 text-sm text-muted">
              Discover electricians, plumbers, carpenters, and AC technicians in your area with
              clear availability and structured quotations.
            </p>
          </Card>
          <Card>
            <Badge variant="warning">Pillar 3</Badge>
            <h2 className="mt-3 text-xl font-semibold text-foreground">Manage Your Living</h2>
            <p className="mt-2 text-sm text-muted">
              Keep a permission-based Digital Home Passport with appliance warranties, repair
              history, and documented service accountability.
            </p>
          </Card>
        </div>
      </section>
    </main>
  );
}
