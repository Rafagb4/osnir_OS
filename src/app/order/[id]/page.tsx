
'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import type { ServiceOrder } from '@/lib/types';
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
  const [logoUrl, setLogoUrl] = useState(defaultLogo);
  const [companyData, setCompanyData] = useState<any>({});
  const [isClient, setIsClient] = useState(false);
  
  const loadData = useCallback(() => {
    if (id) {
      const savedOrdersRaw = localStorage.getItem('serviceOrders');
      if (savedOrdersRaw) {
        const savedOrders = JSON.parse(savedOrdersRaw) as ServiceOrder[];
        const foundOrder = savedOrders.find(o => o.id === id);
        setOrder(foundOrder || getInitialOrderById(id) || null);
      } else {
         setOrder(getInitialOrderById(id) || null);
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
    setIsClient(true);
    loadData();

    const handleStorageChange = () => {
      loadData();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    }
  }, [id, loadData]);

  if (!isClient) {
    return <div className="p-8">Carregando...</div>;
  }
  
  if (!order) {
    return <div className="p-8">Ordem de Serviço não encontrada</div>;
  }

  const subtotal = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = subtotal - (order.discount || 0);
  const reportedDefectsList = order.reportedDefects?.split('\n').filter(d => d.trim() !== '') || [];
  const technicalReportList = order.description?.split('\n').filter(d => d.trim() !== '') || [];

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
             <Link href={`/order/${order.id}/edit`}>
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
            <section className="flex justify-between text-[9.5px] font-semibold mb-1">
                <div className="border-b border-black w-[60%]">
                    <p className="pb-[1px]">Dados do Cliente</p>
                </div>
                <div className="border-b border-black w-[38%]">
                    <p className="border-b border-black pb-[1px]">Numero da OS <span className="float-right">#{order.id}</span></p>
                    <p className="border-b border-black pb-[1px]">Data <span className="float-right">{new Date(order.createdAt).toLocaleDateString()}</span></p>
                    <p className="pb-[1px]">Status <span className="float-right font-bold">{order.status}</span></p>
                </div>
            </section>
            <section className="flex justify-between text-[9.5px] mb-4">
                <div className="w-[60%] border-b border-black pb-1"><p>{order.customerName}</p></div>
                <div className="w-[38%]"></div>
            </section>

             {/* Equipment */}
            <section className="mb-4 text-[9px]">
                <div className="border border-black p-1 min-h-[50px]">
                    <p className="font-semibold border-b border-black mb-1 text-center">Equipamentos</p>
                    <div className="flex justify-between">
                        <span>Veículo: {order.equipments}</span>
                        <span>Data: {order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : 'N/A'}</span>
                    </div>
                     <div className="flex justify-between">
                        <span>Placa: {order.plate || 'N/A'}</span>
                        <span>Km: {order.km || 'N/A'}</span>
                    </div>
                </div>
            </section>

            {/* Defects */}
            {reportedDefectsList.length > 0 && (
              <section className="mb-4 text-[9px]">
                  <div className="border border-black p-1 min-h-[50px]">
                      <p className="font-semibold border-b border-black mb-1 text-center">Defeitos relatados</p>
                      {reportedDefectsList.map((defect, i) => <p key={i}>- {defect}</p>)}
                  </div>
              </section>
            )}

            {/* Technical Report */}
            {technicalReportList.length > 0 && (
              <section className="mb-4 text-[9px]">
                  <div className="border border-black p-1 min-h-[60px]">
                      <p className="font-semibold border-b border-black mb-1 text-center">Laudo Tecnico</p>
                      {technicalReportList.map((l, i) => <p key={i}>{String(i + 1).padStart(2, '0')}: {l}</p>)}
                  </div>
              </section>
            )}
            
            {/* Items Table */}
            {order.items && order.items.length > 0 && (
                <section className="mb-4 text-[9px]">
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
                        {order.items.map((item, idx) => (
                            <tr key={idx}>
                                <td className="border border-black px-1 py-[2px]">{idx + 1}</td>
                                <td className="border border-black px-1 py-[2px]">{item.description}</td>
                                <td className="border border-black px-1 py-[2px] text-center">{item.quantity}</td>
                                <td className="border border-black px-1 py-[2px] text-right">{item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                                <td className="border border-black px-1 py-[2px] text-right">{(item.quantity * item.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                            </tr>
                        ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan={4} className="border border-black px-1 py-[2px] font-semibold text-right">Total de Itens</td>
                                <td className="border border-black px-1 py-[2px] font-semibold text-right">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                            </tr>
                        </tfoot>
                    </table>
                </section>
            )}

             {/* Warranty & Totals */}
            <section className="flex justify-between text-[9px] mb-4">
                <div className="w-[60%]">
                    {order.notes && (
                      <div className="p-1 h-full">
                        <p className="font-bold">Garantia / Observações</p>
                        <p>{order.notes}</p>
                      </div>
                    )}
                </div>
                <div className="w-[38%]">
                    <table className="w-full border-collapse border border-black">
                        <tbody>
                            <tr><td className="border border-black px-1 py-[2px] font-semibold w-[60%]">Subtotal</td><td className="border border-black px-1 py-[2px] text-right w-[40%]">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td></tr>
                            <tr><td className="border border-black px-1 py-[2px] font-semibold">Descontos</td><td className="border border-black px-1 py-[2px] text-right">{(order.discount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td></tr>
                            <tr><td className="border border-black px-1 py-[2px] font-semibold">Total</td><td className="border border-black px-1 py-[2px] text-right font-bold">{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td></tr>
                        </tbody>
                    </table>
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

    