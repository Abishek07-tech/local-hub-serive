import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const SAMPLE_PROPERTIES = [
  {
    id: 1,
    title: "2BHK Apartment in Peelamedu",
    locality: "Peelamedu, Coimbatore",
    rent: "₹14,000/mo",
    deposit: "₹50,000",
    maintenance: "₹1,000/mo",
    status: "AVAILABLE",
  },
  {
    id: 2,
    title: "3BHK Independent House in RS Puram",
    locality: "RS Puram, Coimbatore",
    rent: "₹24,000/mo",
    deposit: "₹1,00,000",
    maintenance: "₹0",
    status: "AVAILABLE",
  },
  {
    id: 3,
    title: "1BHK Studio near Saravanampatti",
    locality: "Saravanampatti, Coimbatore",
    rent: "₹9,500/mo",
    deposit: "₹30,000",
    maintenance: "₹500/mo",
    status: "AVAILABLE",
  },
];

export default function PropertiesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Discover Properties</h1>
        <p className="mt-1 text-sm text-muted">
          Explore rental homes in Coimbatore with transparent upfront cost breakdowns.
        </p>
      </div>

      <Card className="mb-8">
        <div className="grid gap-4 sm:grid-cols-4">
          <Input placeholder="Locality (e.g. Peelamedu)" />
          <Input placeholder="Max Monthly Rent (₹)" type="number" />
          <Input placeholder="Bedrooms (e.g. 2 BHK)" />
          <Button className="w-full">Search Properties</Button>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        {SAMPLE_PROPERTIES.map((p) => (
          <Card key={p.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="success">{p.status}</Badge>
                <span className="text-xs text-muted">{p.locality}</span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-foreground">{p.title}</h2>
              <dl className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Monthly Rent</dt>
                  <dd className="font-medium text-foreground">{p.rent}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Maintenance</dt>
                  <dd className="font-medium text-foreground">{p.maintenance}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Security Deposit</dt>
                  <dd className="font-medium text-foreground">{p.deposit}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-6">
              <Button variant="outline" className="w-full">
                View Cost Breakdown
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

