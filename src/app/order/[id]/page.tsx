
'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import type { ServiceOrder, Client } from '@/lib/types';
import { getServiceOrderById as getInitialOrderById } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Printer, Share2, ArrowLeft, Edit } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const defaultLogo = 'https://i.imgur.com/J1yJO3s.png';

export default function ServiceOrderPage() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [logoUrl, setLogoUrl] = useState(defaultLogo);
  const [companyData, setCompanyData] = useState<any>({});
  const [isClientSide, setIsClientSide] = useState(false);
  
  const loadData = useCallback(() => {
    if (id) {
      const savedOrdersRaw = localStorage.getItem('serviceOrders');
      let foundOrder: ServiceOrder | undefined;

      if (savedOrdersRaw) {
        const savedOrders = JSON.parse(savedOrdersRaw) as ServiceOrder[];
        foundOrder = savedOrders.find(o => o.id === id);
      } 
      
      if (foundOrder) {
          setOrder(foundOrder);
          if (foundOrder.clientId) {
              const clientsRaw = localStorage.getItem('clients');
              if (clientsRaw) {
                  const clients = JSON.parse(clientsRaw) as Client[];
                  const foundClient = clients.find(c => c.id === foundOrder.clientId);
                  setClient(foundClient || null);
              }
          }
      } else {
         const initialOrder = getInitialOrderById(id);
         setOrder(initialOrder || null);
      }
    }
    
    const companyDataRaw = localStorage.getItem('companyData');
    if (companyDataRaw) {
        const parsedData = JSON.parse(companyDataRaw);
        setCompanyData(parsedData);
        setLogoUrl(parsedData.logoUrl || defaultLogo);
    } else {
        setLogoUrl(defaultLogo);
        // Set default company data if nothing in local storage
        setCompanyData({
            name: 'WG Diesel E Direção Hidráulica',
            owners: 'Wesley/Frank/Wilson',
            address: 'Vereador Pedro Júlio, 30, Jd Andere, Varginha - MG',
            mobile: '(35) 98854-1060',
            email: 'wesleyasw@hotmail.com',
            cnpj: '41142956000105',
        });
    }
  }, [id]);

  useEffect(() => {
    setIsClientSide(true);
    loadData();

    const handleStorageChange = () => {
      loadData();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    }
  }, [id, loadData]);

  if (!isClientSide) {
    return <div className="p-8">Carregando...</div>;
  }
  
  if (!order) {
    return <div className="p-8">Ordem de Serviço não encontrada</div>;
  }

  const services = (order.items || []).filter(i => i.type === 'service');
  const products = (order.items || []).filter(i => i.type === 'product');

  const servicesTotal = services.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const productsTotal = products.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const subtotal = (order.items || []).reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = subtotal - (order.discount || 0);

  const reportedDefectsList = order.reportedDefects?.split('\n').filter(d => d.trim() !== '') || [];

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Ordem de Serviço #${order.id}`,
        text: `Veja os detalhes da Ordem de Serviço #${order.id}`,
        url: window.location.href,
      })
        .then(() => console.log('Successful share'))
        .catch((error) => console.log('Error sharing', error));
    } else {
      alert('A função de compartilhamento não é suportada neste navegador.');
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen">
       <header className="p-4 flex justify-between items-center no-print">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" asChild>
            <Link href="/orders">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="text-xl font-semibold text-gray-800">Detalhes da OS</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
             <Link href={`/orders/${order.id}`}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
             </Link>
          </Button>
          <Button variant="outline" onClick={handleShare}>
            <Share2 className="mr-2 h-4 w-4" />
            Compartilhar
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Imprimir
          </Button>
        </div>
      </header>

      <main className="p-4 md:p-8">
        <div className="print-container a4-paper mx-auto bg-white p-[12mm] text-black">
            {/* Header */}
            <header className="flex justify-between items-center mb-2">
                <div className="w-[90px] h-[90px] flex-shrink-0">
                    <Image src={logoUrl} alt="Logo" width={90} height={90} className="w-full h-full object-contain" />
                </div>
                <div className="text-right text-[10.5px] leading-[1.5] font-normal max-w-[400px] space-y-px">
                    <p className="font-semibold text-[11.5px]">{companyData.name}</p>
                    <p>{companyData.owners}</p>
                    <p>{companyData.address}</p>
                    <p>{companyData.mobile} / {companyData.email}</p>
                    <p>CNPJ: {companyData.cnpj}</p>
                </div>
            </header>
            <hr className="border-black border-t-[1.5px] mb-2"/>
            <h2 className="text-center font-bold text-[12.5px] mb-2">ORDEM DE SERVIÇO</h2>

            {/* Client and OS Info */}
             <section className="flex justify-between text-[9.5px] font-semibold mb-4">
                <div className="w-[60%]">
                    <div className="border-t border-b border-black py-1">
                        <p>Dados do Cliente</p>
                    </div>
                    <div className="font-normal mt-1 text-[9px] leading-snug space-y-0.5">
                      <p className="font-semibold text-[9.5px]">{order.customerName}</p>
                      {client?.cpf && <p>CPF/CNPJ: {client.cpf}</p>}
                      {client?.cnpj && <p>CPF/CNPJ: {client.cnpj}</p>}
                      {client?.address && <p>{client.address}{client.number && `, ${client.number}`}{client.neighborhood && ` - ${client.neighborhood}`}</p>}
                      {client?.city && <p>{client.city}{client.state && ` / ${client.state}`}{client.cep && ` - CEP: ${client.cep}`}</p>}
                      {order.customerPhone && <p>Telefone: {order.customerPhone}</p>}
                      {client?.email && <p>Email: {client.email}</p>}
                    </div>
                </div>
                <div className="w-[38%] border-t border-b border-black">
                    <p className="border-b border-black py-1">Numero da OS <span className="float-right">#{order.id}</span></p>
                    <p className="border-b border-black py-1">Data <span className="float-right">{new Date(order.createdAt).toLocaleDateString()}</span></p>
                    <p className="py-1">Status <span className="float-right font-bold">{order.status}</span></p>
                </div>
            </section>
            
             {/* Equipment */}
            <section className="mb-4 text-[9px]">
                <p className="font-semibold text-center mb-1">Equipamentos</p>
                <div className="border border-black p-1 min-h-[50px] whitespace-pre-wrap">
                    {order.equipments}
                </div>
            </section>

            {/* Defects */}
            {reportedDefectsList.length > 0 && (
              <section className="mb-4 text-[9px]">
                   <p className="font-semibold text-center mb-1">Defeitos relatados</p>
                  <div className="border border-black p-1 min-h-[50px]">
                      {reportedDefectsList.map((defect, i) => <p key={i}>- {defect}</p>)}
                  </div>
              </section>
            )}

            {/* Technical Report */}
            {order.description && (
              <section className="mb-4 text-[9px]">
                  <p className="font-semibold text-center mb-1">Laudo Tecnico</p>
                  <div className="border border-black p-1 min-h-[60px] whitespace-pre-wrap">
                      {order.description}
                  </div>
              </section>
            )}
            
            {/* Services Table */}
            {services.length > 0 && (
                <section className="mb-4 text-[9px]">
                    <p className="font-semibold text-center mb-1">Serviços Prestados</p>
                    <table className="w-full border-collapse border border-black text-left">
                        <thead>
                            <tr>
                                <th className="border border-black px-1 py-[2px] w-[5%]">Item</th>
                                <th className="border border-black px-1 py-[2px]">Descrição</th>
                                <th className="border border-black px-1 py-[2px] w-[10%] text-center">Qtd</th>
                                <th className="border border-black px-1 py-[2px] w-[15%] text-right">Preço Unit.</th>
                                <th className="border border-black px-1 py-[2px] w-[15%] text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                        {services.map((item, idx) => (
                            <tr key={idx}>
                                <td className="border border-black px-1 py-[2px]">{idx + 1}</td>
                                <td className="border border-black px-1 py-[2px]">{item.description}</td>
                                <td className="border border-black px-1 py-[2px] text-center">{item.quantity}</td>
                                <td className="border border-black px-1 py-[2px] text-right">{item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                                <td className="border border-black px-1 py-[2px] text-right">{(item.quantity * item.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                            </tr>
                        ))}
                         <tr className="font-bold">
                            <td colSpan={4} className="border border-black px-1 py-[2px] text-right">Total de serviço</td>
                            <td className="border border-black px-1 py-[2px] text-right">
                                {servicesTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </td>
                        </tr>
                        </tbody>
                    </table>
                </section>
            )}
            
            {/* Products Table */}
            {products.length > 0 && (
                <section className="mb-4 text-[9px]">
                    <p className="font-semibold text-center mb-1">Peças / Produtos</p>
                    <table className="w-full border-collapse border border-black text-left">
                        <thead>
                            <tr>
                                <th className="border border-black px-1 py-[2px] w-[5%]">Item</th>
                                <th className="border border-black px-1 py-[2px]">Descrição</th>
                                <th className="border border-black px-1 py-[2px] w-[10%] text-center">Qtd</th>
                                <th className="border border-black px-1 py-[2px] w-[15%] text-right">Preço Unit.</th>
                                <th className="border border-black px-1 py-[2px] w-[15%] text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                        {products.map((item, idx) => (
                            <tr key={idx}>
                                <td className="border border-black px-1 py-[2px]">{idx + 1}</td>
                                <td className="border border-black px-1 py-[2px]">{item.description}</td>
                                <td className="border border-black px-1 py-[2px] text-center">{item.quantity}</td>
                                <td className="border border-black px-1 py-[2px] text-right">{item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                                <td className="border border-black px-1 py-[2px] text-right">{(item.quantity * item.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                            </tr>
                        ))}
                         <tr className="font-bold">
                            <td colSpan={4} className="border border-black px-1 py-[2px] text-right">Total de produtos</td>
                            <td className="border border-black px-1 py-[2px] text-right">
                                {productsTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </td>
                        </tr>
                        </tbody>
                    </table>
                </section>
            )}

             {/* Warranty & Totals */}
            <section className="flex justify-between text-[9px] mb-4">
                <div className="w-[60%]">
                     <div className="border-t border-b border-black py-1 mb-1">
                        <p className="font-bold">Garantia</p>
                    </div>
                    <p className="whitespace-pre-wrap">{order.notes}</p>
                </div>
                <div className="w-[38%] font-semibold">
                    <div className="flex justify-between border-t border-b border-black py-1">
                        <span>Subtotal</span>
                        <span>{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                    </div>
                    <div className="flex justify-between border-b border-black py-1">
                        <span>Descontos</span>
                        <span>{(order.discount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                    </div>
                     <div className="flex justify-between border-b border-black py-1 font-bold">
                        <span>Total</span>
                        <span>{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                    </div>
                </div>
            </section>

            {/* Signatures */}
            <section className="flex justify-between text-[9px] mt-16">
                <div className="border-t border-black w-56 pt-1 text-center">
                    <p>Assinatura do Técnico</p>
                </div>
                <div className="border-t border-black w-56 pt-1 text-center">
                    <p>Assinatura do Cliente</p>
                </div>
            </section>
        </div>
      </main>
    </div>
  );
}

    

    
