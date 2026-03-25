import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  User, 
  Truck, 
  Package, 
  Plus, 
  Trash2, 
  Brain, 
  CheckCircle2, 
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Save,
  Send,
  Upload,
  Search,
  DollarSign,
  Globe
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import { GoogleGenAI } from "@google/genai";

interface DeclarationItem {
  id: string;
  description: string;
  productDescription: string;
  hsCode: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  originCountry: string;
}

interface DeclarationData {
  consignee: {
    name: string;
    address: string;
    taxId: string;
    country: string;
  };
  shipper: {
    name: string;
    address: string;
    country: string;
  };
  shipment: {
    mode: 'air' | 'sea' | 'land';
    portOfEntry: string;
    billOfLading: string;
    invoiceNumber: string;
    currency: string;
  };
  items: DeclarationItem[];
}

const initialData: DeclarationData = {
  consignee: { name: '', address: '', taxId: '', country: 'UAE' },
  shipper: { name: '', address: '', country: '' },
  shipment: { mode: 'air', portOfEntry: 'DXB', billOfLading: '', invoiceNumber: '', currency: 'AED' },
  items: []
};

export default function CustomsDeclarationSubmission() {
  const { t, isRtl } = useLanguage();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<DeclarationData>(initialData);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const addItem = () => {
    const newItem: DeclarationItem = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      productDescription: '',
      hsCode: '',
      quantity: 1,
      unitPrice: 0,
      totalValue: 0,
      originCountry: ''
    };
    setData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeItem = (id: string) => {
    setData(prev => ({ ...prev, items: prev.items.filter(item => item.id !== id) }));
  };

  const updateItem = (id: string, field: keyof DeclarationItem, value: any) => {
    setData(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          if (field === 'quantity' || field === 'unitPrice') {
            updated.totalValue = updated.quantity * updated.unitPrice;
          }
          return updated;
        }
        return item;
      })
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    toast.info(t('analyzingDocument'));

    try {
      // Simulate AI extraction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, we would call Gemini here to extract data
      // For now, we'll populate some sample data
      setData(prev => ({
        ...prev,
        shipper: { name: 'Global Logistics Inc.', address: '123 Trade St, London, UK', country: 'UK' },
        shipment: { ...prev.shipment, invoiceNumber: 'INV-2024-001', billOfLading: 'BL-998877' },
        items: [
          { 
            id: '1', 
            description: 'Electronic Components', 
            productDescription: 'High-precision integrated circuits for industrial automation systems, including microcontrollers and voltage regulators.',
            hsCode: '8542.31', 
            quantity: 500, 
            unitPrice: 10, 
            totalValue: 5000, 
            originCountry: 'UK' 
          }
        ]
      }));
      
      toast.success(t('aiFill'));
      setStep(2); // Move to next step to show extracted data
    } catch (error) {
      toast.error(t('declarationError'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success(t('declarationSuccess'));
      // Reset or navigate away
    } catch (error) {
      toast.error(t('declarationError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center text-brand">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-zinc-900">{t('consigneeInfo')}</h3>
                <p className="text-sm text-zinc-500">Enter recipient details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">{t('consigneeInfo')} - {t('fileName')}</label>
                <input 
                  type="text" 
                  value={data.consignee.name}
                  onChange={e => setData(prev => ({ ...prev, consignee: { ...prev.consignee, name: e.target.value } }))}
                  className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
                  placeholder="Company Name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">Tax ID / TRN</label>
                <input 
                  type="text" 
                  value={data.consignee.taxId}
                  onChange={e => setData(prev => ({ ...prev, consignee: { ...prev.consignee, taxId: e.target.value } }))}
                  className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
                  placeholder="100XXXXXXXXXXXX"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">Address</label>
                <textarea 
                  value={data.consignee.address}
                  onChange={e => setData(prev => ({ ...prev, consignee: { ...prev.consignee, address: e.target.value } }))}
                  className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all h-24"
                  placeholder="Full Delivery Address"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-zinc-900">{t('shipperInfo')}</h3>
                  <p className="text-sm text-zinc-500">Enter sender details</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">Shipper Name</label>
                  <input 
                    type="text" 
                    value={data.shipper.name}
                    onChange={e => setData(prev => ({ ...prev, shipper: { ...prev.shipper, name: e.target.value } }))}
                    className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">Country</label>
                  <input 
                    type="text" 
                    value={data.shipper.country}
                    onChange={e => setData(prev => ({ ...prev, shipper: { ...prev.shipper, country: e.target.value } }))}
                    className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-zinc-900">{t('shipmentDetails')}</h3>
                <p className="text-sm text-zinc-500">Logistics and reference numbers</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">Transport Mode</label>
                <div className="flex gap-2">
                  {['air', 'sea', 'land'].map(mode => (
                    <button
                      key={mode}
                      onClick={() => setData(prev => ({ ...prev, shipment: { ...prev.shipment, mode: mode as any } }))}
                      className={cn(
                        "flex-1 p-3 rounded-xl border text-sm font-bold transition-all",
                        data.shipment.mode === mode 
                          ? "bg-brand text-white border-brand shadow-lg" 
                          : "bg-zinc-50 text-zinc-500 border-zinc-100 hover:border-brand/30"
                      )}
                    >
                      {mode.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">Port of Entry</label>
                <select 
                  value={data.shipment.portOfEntry}
                  onChange={e => setData(prev => ({ ...prev, shipment: { ...prev.shipment, portOfEntry: e.target.value } }))}
                  className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
                >
                  <option value="DXB">Dubai Airport (DXB)</option>
                  <option value="DWC">Al Maktoum Airport (DWC)</option>
                  <option value="JEBEL_ALI">Jebel Ali Port</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">Bill of Lading / AWB</label>
                <input 
                  type="text" 
                  value={data.shipment.billOfLading}
                  onChange={e => setData(prev => ({ ...prev, shipment: { ...prev.shipment, billOfLading: e.target.value } }))}
                  className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-wider">Invoice Number</label>
                <input 
                  type="text" 
                  value={data.shipment.invoiceNumber}
                  onChange={e => setData(prev => ({ ...prev, shipment: { ...prev.shipment, invoiceNumber: e.target.value } }))}
                  className="w-full p-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
                />
              </div>
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-zinc-900">{t('itemDescription')}</h3>
                  <p className="text-sm text-zinc-500">List of goods in this shipment</p>
                </div>
              </div>
              <button 
                onClick={addItem}
                className="flex items-center gap-2 px-4 py-2 bg-brand text-white rounded-xl font-bold text-sm shadow-lg shadow-brand/20 hover:scale-105 transition-all"
              >
                <Plus className="w-4 h-4" />
                {t('hsCodeManualAdd')}
              </button>
            </div>

            <div className="space-y-4">
              {data.items.map((item, index) => (
                <div key={item.id} className="p-6 bg-zinc-50 border border-zinc-100 rounded-[2rem] relative group">
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('itemDescription')}</label>
                      <input 
                        type="text" 
                        value={item.description}
                        onChange={e => updateItem(item.id, 'description', e.target.value)}
                        className="w-full p-3 bg-white border border-zinc-200 rounded-xl outline-none focus:border-brand"
                        placeholder="Item Name / Short Description"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('hsCode')}</label>
                      <input 
                        type="text" 
                        value={item.hsCode}
                        onChange={e => updateItem(item.id, 'hsCode', e.target.value)}
                        className="w-full p-3 bg-white border border-zinc-200 rounded-xl outline-none focus:border-brand"
                        placeholder="0000.00"
                      />
                    </div>
                    <div className="md:col-span-3 space-y-2">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('hsCodeManualDescription')}</label>
                      <textarea 
                        value={item.productDescription}
                        onChange={e => updateItem(item.id, 'productDescription', e.target.value)}
                        className="w-full p-3 bg-white border border-zinc-200 rounded-xl outline-none focus:border-brand min-h-[100px] resize-none"
                        placeholder="Provide a detailed product description for customs clearance..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('quantity')}</label>
                      <input 
                        type="number" 
                        value={item.quantity}
                        onChange={e => updateItem(item.id, 'quantity', Number(e.target.value))}
                        className="w-full p-3 bg-white border border-zinc-200 rounded-xl outline-none focus:border-brand"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('unitPrice')}</label>
                      <input 
                        type="number" 
                        value={item.unitPrice}
                        onChange={e => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                        className="w-full p-3 bg-white border border-zinc-200 rounded-xl outline-none focus:border-brand"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('totalValue')}</label>
                      <div className="p-3 bg-brand/5 border border-brand/20 rounded-xl font-black text-brand flex items-center justify-between">
                        <span>{item.totalValue.toLocaleString()}</span>
                        <span className="text-[8px] opacity-60">{data.shipment.currency}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {data.items.length > 0 && (
                <div className="mt-8 p-6 bg-zinc-900 rounded-[2rem] text-white flex items-center justify-between shadow-xl shadow-zinc-900/20">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-brand" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Total Shipment Value</p>
                      <p className="text-2xl font-black">
                        {data.items.reduce((sum, item) => sum + item.totalValue, 0).toLocaleString()} 
                        <span className="text-sm ml-2 text-zinc-400">{data.shipment.currency}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Total Items</p>
                    <p className="text-xl font-black">{data.items.length}</p>
                  </div>
                </div>
              )}

              {data.items.length === 0 && (
                <div className="py-12 text-center border-2 border-dashed border-zinc-100 rounded-[2rem]">
                  <Package className="w-12 h-12 text-zinc-200 mx-auto mb-4" />
                  <p className="text-zinc-400 font-bold">No items added yet</p>
                </div>
              )}
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-green-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-zinc-900">Review & Submit</h3>
                <p className="text-sm text-zinc-500">Verify all information before final submission</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-zinc-50 rounded-[2rem] space-y-4">
                <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Parties</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Shipper:</span>
                    <span className="font-bold text-zinc-900">{data.shipper.name || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Consignee:</span>
                    <span className="font-bold text-zinc-900">{data.consignee.name || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-zinc-50 rounded-[2rem] space-y-4">
                <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Shipment</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Mode:</span>
                    <span className="font-bold text-zinc-900 uppercase">{data.shipment.mode}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Invoice:</span>
                    <span className="font-bold text-zinc-900">{data.shipment.invoiceNumber || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 p-6 bg-brand/5 border border-brand/10 rounded-[2rem]">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-black text-brand uppercase tracking-widest">Summary</h4>
                  <div className="text-2xl font-black text-brand">
                    {data.items.reduce((sum, item) => sum + item.totalValue, 0).toLocaleString()} {data.shipment.currency}
                  </div>
                </div>
                <div className="text-sm text-brand/70">
                  Total Items: {data.items.length}
                </div>
              </div>
            </div>

            <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              <p className="text-xs text-amber-700 font-medium">
                By submitting, you certify that all information provided is accurate and complete according to UAE Customs laws.
              </p>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-zinc-900 font-display tracking-tight mb-2">
            {t('declarationSubmission')}
          </h1>
          <p className="text-zinc-500 font-medium">
            {t('customsDeclaration')} - Smart Portal
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="relative cursor-pointer group">
            <input 
              type="file" 
              className="hidden" 
              onChange={handleFileUpload}
              accept=".pdf,.jpg,.jpeg,.png"
            />
            <div className="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-2xl font-black text-sm hover:bg-brand transition-all shadow-xl shadow-zinc-900/20">
              <Brain className={cn("w-4 h-4", isAnalyzing && "animate-pulse")} />
              {isAnalyzing ? t('auditorAnalyzing') : t('aiFill')}
            </div>
          </label>
          <button className="p-3 bg-white border border-zinc-100 rounded-2xl text-zinc-400 hover:text-brand transition-all shadow-sm">
            <Save className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-12 relative h-2 bg-zinc-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${(step / 4) * 100}%` }}
          className="absolute top-0 left-0 h-full bg-brand"
        />
      </div>

      <div className="bg-white rounded-[3rem] shadow-2xl shadow-zinc-200/50 border border-zinc-100 overflow-hidden">
        <div className="p-8 lg:p-12">
          {renderStep()}
        </div>

        <div className="p-8 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between">
          <button
            onClick={prevStep}
            disabled={step === 1}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm transition-all",
              step === 1 ? "text-zinc-300 cursor-not-allowed" : "text-zinc-600 hover:bg-zinc-100"
            )}
          >
            {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {t('back')}
          </button>

          {step < 4 ? (
            <button
              onClick={nextStep}
              className="flex items-center gap-2 px-8 py-4 bg-zinc-900 text-white rounded-2xl font-black text-sm shadow-xl shadow-zinc-900/20 hover:bg-brand transition-all"
            >
              {t('next')}
              {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-10 py-4 bg-brand text-white rounded-2xl font-black text-sm shadow-xl shadow-brand/20 hover:scale-105 transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {t('submitDeclaration')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
