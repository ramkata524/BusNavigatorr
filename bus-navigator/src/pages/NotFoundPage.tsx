import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <Compass size={26} />
      </div>
      <h1 className="text-lg font-bold text-ink">Страницата не е намерена</h1>
      <p className="mt-1.5 max-w-xs text-sm text-muted">
        Възможно е адресът да е променен или страницата да не съществува.
      </p>
      <Link to="/" className="mt-5">
        <Button icon={<ArrowLeft size={16} />}>Обратно към началото</Button>
      </Link>
    </div>
  );
}
