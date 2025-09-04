import Dashboard from '@/components/dashboard';
import { getServiceOrders, getTechnicians } from '@/lib/data';

export default function Home() {
  const initialOrders = getServiceOrders();
  const initialTechnicians = getTechnicians();

  return (
      <Dashboard initialOrders={initialOrders} initialTechnicians={initialTechnicians} />
  );
}
