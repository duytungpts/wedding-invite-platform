import { Button } from "@web/components/ui/button";
import { Card, Input, Label } from "@web/components/ui/input";
import "../admin-v2.css";

export default function TailwindCheckPage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <Card className="space-y-3">
        <h1 className="text-xl font-bold text-wed-accent">Tailwind + shadcn OK</h1>
        <Label>
          Kiểm tra input
          <Input placeholder="Nhập gì đó…" />
        </Label>
        <Button>Nút shadcn</Button>
      </Card>
    </main>
  );
}
