import React, { useState } from 'react';
import { Briefcase, Plus, MapPin, Clock, Users, Building2, Search, Edit, Trash2, Eye } from 'lucide-react';

const initialListings = [
  { id: 1, title: 'Frontend SDE Intern', type: 'Internship', location: 'Bangalore', openings: 3, deadline: 'Apr 20, 2026', applicants: 85, shortlisted: 22, status: 'active', skills: ['React.js', 'JavaScript', 'CSS'], minCGPA: 7.5 },
  { id: 2, title: 'Backend Engineer', type: 'Full-time', location: 'Hyderabad', openings: 5, deadline: 'Apr 15, 2026', applicants: 142, shortlisted: 35, status: 'active', skills: ['Node.js', 'Express', 'MongoDB'], minCGPA: 7.0 },
  { id: 3, title: 'Full Stack Developer', type: 'Full-time', location: 'Remote', openings: 2, deadline: 'Apr 25, 2026', applicants: 48, shortlisted: 12, status: 'active', skills: ['React', 'Node.js', 'SQL'], minCGPA: 7.0 },
  { id: 4, title: 'Data Analyst Intern', type: 'Internship', location: 'Noida', openings: 4, deadline: 'Mar 30, 2026', applicants: 165, shortlisted: 40, status: 'closed', skills: ['Python', 'SQL', 'Tableau'], minCGPA: 6.5 },
];

const CompanyActiveListings = () => {
  const [listings] = useState(initialListings);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = listings.filter(l => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (searchTerm && !l.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20"><Briefcase className="w-6 h-6 text-emerald-400" /></div>
            Active Job Listings
          </h1>
          <p className="text-neutral-400 text-sm mt-2 ml-14">Manage job postings and track application pipelines.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="px-5 py-2.5 bg-white text-black font-bold rounded-xl text-sm hover:bg-neutral-200 transition flex items-center gap-2 shadow-lg shadow-white/5">
          <Plus className="w-4 h-4" /> Post New Listing
        </button>
      </div>

      {/* New Listing Form */}
      {showForm && (
        <div className="bg-neutral-800 border border-emerald-500/30 p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4">Create New Job Listing</h3>
          <div className="grid grid-cols-2 gap-4">
            <input placeholder="Job Title" className="bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
            <select className="bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500">
              <option>Full-time</option><option>Internship</option><option>Contract</option>
            </select>
            <input placeholder="Location" className="bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
            <input placeholder="Number of Openings" type="number" className="bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
            <input placeholder="Required Skills (comma separated)" className="col-span-2 bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
            <input placeholder="Minimum CGPA" type="number" step="0.1" className="bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
            <input placeholder="Application Deadline" type="date" className="bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
          </div>
          <div className="flex justify-end gap-3 mt-5">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-neutral-700 text-neutral-400 rounded-xl text-sm font-medium hover:bg-neutral-700 transition">Cancel</button>
            <button className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-500 transition shadow-lg shadow-emerald-600/20">Publish Listing</button>
          </div>
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input type="text" placeholder="Search listings..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-800 border border-neutral-700 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 text-white" />
        </div>
        {['all', 'active', 'closed'].map((f) => (
          <button key={f} onClick={() => setStatusFilter(f)}
            className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all capitalize ${
              statusFilter === f ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'text-neutral-400 border-neutral-700 hover:border-neutral-600'
            }`}>{f === 'all' ? 'All' : f}</button>
        ))}
      </div>

      {/* Listings */}
      <div className="flex flex-col gap-4">
        {filtered.map((listing) => (
          <div key={listing.id} className={`bg-neutral-800 p-6 rounded-2xl border transition-shadow hover:shadow-md ${listing.status === 'closed' ? 'border-neutral-700 opacity-60' : 'border-neutral-700'}`}>
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 rounded-xl bg-neutral-700 flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-6 h-6 text-neutral-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg font-bold text-white">{listing.title}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${listing.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-neutral-700 text-neutral-400 border-neutral-600'}`}>
                    {listing.status === 'active' ? '● Active' : 'Closed'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-indigo-500/10 text-indigo-400 border-indigo-500/30">{listing.type}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-neutral-500 mt-1">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{listing.location}</span>
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" />{listing.openings} openings</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{listing.deadline}</span>
                  <span>Min CGPA: {listing.minCGPA}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-3">
                  {listing.skills.map((s, i) => (
                    <span key={i} className="px-2.5 py-1 bg-neutral-700 text-neutral-300 text-xs font-medium rounded-lg border border-neutral-600">{s}</span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-6 flex-shrink-0">
                <div className="text-center"><div className="text-lg font-black text-blue-400">{listing.applicants}</div><div className="text-[10px] text-neutral-500 uppercase font-bold">Applied</div></div>
                <div className="text-center"><div className="text-lg font-black text-emerald-400">{listing.shortlisted}</div><div className="text-[10px] text-neutral-500 uppercase font-bold">Shortlisted</div></div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-neutral-400 hover:text-white transition"><Eye className="w-4 h-4" /></button>
                  <button className="p-2 text-neutral-400 hover:text-white transition"><Edit className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CompanyActiveListings;
