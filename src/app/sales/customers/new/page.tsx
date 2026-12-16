'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Sparkles, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewCustomerPage() {
  const router = useRouter();
  const { addCustomer, pushToast } = useAppStore();

  const [customerType, setCustomerType] = useState<'Business' | 'Individual'>('Business');
  const [salutation, setSalutation] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [workPhone, setWorkPhone] = useState('');
  const [mobile, setMobile] = useState('');
  const [language, setLanguage] = useState('English');
  const [commEmail, setCommEmail] = useState(true);
  const [commSms, setCommSms] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'other' | 'address' | 'contacts' | 'custom' | 'tags' | 'remarks'
  >('other');
  const [gstTreatment, setGstTreatment] = useState('Registered Business - Regular');
  const [placeOfSupply, setPlaceOfSupply] = useState('Telangana');
  const [gstin, setGstin] = useState('');
  const [pan, setPan] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [remarks, setRemarks] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = (displayName || companyName || `${firstName} ${lastName}`).trim();
    if (!finalName) return;
    addCustomer({
      name: (companyName || finalName).toUpperCase(),
      displayName: finalName.toUpperCase(),
      email: email.trim() || 'accounts@customer.in',
      phone: workPhone.trim() || mobile.trim() || '+91 40 2300 0000',
      gstin: gstin.trim() || '36AAACC1234A1Z5',
      pan: pan.trim() || 'AAACC1234A',
      billingAddress: billingAddress.trim() || 'Industrial Park',
      city,
      state: placeOfSupply,
      paymentTerms: 'Net 30',
      portalEnabled: true,
      status: 'Active',
    });
    router.push('/sales/customers');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Customer</h1>
          <button
            type="button"
            onClick={() => router.push('/sales/customers')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-w-4xl space-y-5 text-xs flex-1">
          {/* GSTIN Prefill Banner matching Screenshot 8 */}
          <div className="bg-blue-50/70 border border-blue-200 rounded-lg px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-slate-700">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Prefill Customer details from the GST portal using the Customer&apos;s GSTIN.
            </span>
            <button
              type="button"
              onClick={() => {
                setCompanyName('BHARAT BIOTECH INTERNATIONAL LIMITED');
                setDisplayName('BHARAT BIOTECH INTERNATIONAL LIMITED');
                setGstin('36AAACB4921K1Z5');
                setPan('AAACB4921K');
                setCity('Hyderabad');
                setPlaceOfSupply('Telangana');
                pushToast({ title: 'Prefilled from GSTIN 36AAACB4921K1Z5', variant: 'info' });
              }}
              className="text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              Prefill &rsaquo;
            </button>
          </div>

          <div className="max-w-2xl space-y-4">
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Customer Type</label>
              <div className="col-span-12 sm:col-span-8 flex items-center gap-6">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={customerType === 'Business'}
                    onChange={() => setCustomerType('Business')}
                  />
                  <span>Business</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={customerType === 'Individual'}
                    onChange={() => setCustomerType('Individual')}
                  />
                  <span>Individual</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Primary Contact</label>
              <div className="col-span-12 sm:col-span-8 grid grid-cols-3 gap-2">
                <select
                  value={salutation}
                  onChange={(e) => setSalutation(e.target.value)}
                  className="h-9 px-2 border border-slate-200 rounded-md bg-white"
                >
                  <option value="">Salutation</option>
                  <option value="Mr.">Mr.</option>
                  <option value="Ms.">Ms.</option>
                  <option value="Dr.">Dr.</option>
                </select>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First Name"
                  className="h-9 px-3 border border-blue-400 rounded-md"
                />
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last Name"
                  className="h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Company Name</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => {
                    setCompanyName(e.target.value);
                    if (!displayName) setDisplayName(e.target.value);
                  }}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Display Name*</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Select or type to add"
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Email Address</label>
              <div className="col-span-12 sm:col-span-8 relative">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 pl-8 pr-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Phone</label>
              <div className="col-span-12 sm:col-span-8 grid grid-cols-2 gap-2">
                <div className="flex">
                  <span className="h-9 px-2 bg-slate-50 border border-r-0 border-slate-200 rounded-l-md flex items-center text-slate-500">
                    +91
                  </span>
                  <input
                    type="text"
                    value={workPhone}
                    onChange={(e) => setWorkPhone(e.target.value)}
                    placeholder="Work Phone"
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-r-md"
                  />
                </div>
                <div className="flex">
                  <span className="h-9 px-2 bg-slate-50 border border-r-0 border-slate-200 rounded-l-md flex items-center text-slate-500">
                    +91
                  </span>
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Mobile"
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-r-md"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Customer Language</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Telugu">Telugu</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Communication Channels</label>
              <div className="col-span-12 sm:col-span-8 flex items-center gap-5">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commEmail}
                    onChange={(e) => setCommEmail(e.target.checked)}
                  />
                  <span>Email</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commSms}
                    onChange={(e) => setCommSms(e.target.checked)}
                  />
                  <span>SMS</span>
                </label>
              </div>
            </div>
          </div>

          {/* Sub-Tabs matching Screenshot 8 */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex flex-wrap gap-6 border-b border-slate-200 text-xs font-medium">
              {[
                { id: 'other', label: 'Other Details' },
                { id: 'address', label: 'Address' },
                { id: 'contacts', label: 'Contact Persons' },
                { id: 'custom', label: 'Custom Fields' },
                { id: 'tags', label: 'Reporting Tags' },
                { id: 'remarks', label: 'Remarks' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as typeof activeTab)}
                  className={`pb-2.5 border-b-2 cursor-pointer ${
                    activeTab === t.id
                      ? 'border-blue-600 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-500'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="pt-4 max-w-xl space-y-3">
              {activeTab === 'other' && (
                <>
                  <div className="grid grid-cols-12 items-center gap-3">
                    <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">GST Treatment*</label>
                    <div className="col-span-12 sm:col-span-8">
                      <select
                        value={gstTreatment}
                        onChange={(e) => setGstTreatment(e.target.value)}
                        className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                      >
                        <option value="Registered Business - Regular">Registered Business - Regular</option>
                        <option value="Registered Business - Composition">Registered Business - Composition</option>
                        <option value="Unregistered Business">Unregistered Business</option>
                        <option value="SEZ Unit / Developer">SEZ Unit / Developer</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center gap-3">
                    <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Place of Supply*</label>
                    <div className="col-span-12 sm:col-span-8">
                      <select
                        value={placeOfSupply}
                        onChange={(e) => setPlaceOfSupply(e.target.value)}
                        className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                      >
                        <option value="Telangana">Telangana (36)</option>
                        <option value="Karnataka">Karnataka (29)</option>
                        <option value="Maharashtra">Maharashtra (27)</option>
                        <option value="Andhra Pradesh">Andhra Pradesh (37)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center gap-3">
                    <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">GSTIN</label>
                    <div className="col-span-12 sm:col-span-8">
                      <input
                        type="text"
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value)}
                        placeholder="36AABCH4912K1Z5"
                        className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center gap-3">
                    <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">PAN</label>
                    <div className="col-span-12 sm:col-span-8">
                      <input
                        type="text"
                        value={pan}
                        onChange={(e) => setPan(e.target.value)}
                        className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
                      />
                    </div>
                  </div>
                </>
              )}
              {activeTab === 'address' && (
                <>
                  <div className="grid grid-cols-12 items-center gap-3">
                    <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Billing Address</label>
                    <div className="col-span-12 sm:col-span-8">
                      <input
                        type="text"
                        value={billingAddress}
                        onChange={(e) => setBillingAddress(e.target.value)}
                        className="w-full h-9 px-3 border border-slate-200 rounded-md"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center gap-3">
                    <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">City</label>
                    <div className="col-span-12 sm:col-span-8">
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-9 px-3 border border-slate-200 rounded-md"
                      />
                    </div>
                  </div>
                </>
              )}
              {activeTab === 'remarks' && (
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Internal customer notes..."
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              )}
              {(activeTab === 'contacts' || activeTab === 'custom' || activeTab === 'tags') && (
                <p className="text-slate-500">Additional contacts, custom fields &amp; reporting tags are enabled automatically upon save.</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => router.push('/sales/customers')}
              className="px-5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
