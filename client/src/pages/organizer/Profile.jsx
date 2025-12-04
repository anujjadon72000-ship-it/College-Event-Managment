// // src/pages/organizer/Profile.jsx
// import React, { useEffect, useState } from 'react';
// import axios from 'axios';

// export default function Profile() {
//   const [organizer, setOrganizer] = useState({});
//   const [editing, setEditing] = useState(false);

//   useEffect(() => {
//     axios.get('/api/organizer/profile')
//       .then(res => setOrganizer(res.data))
//       .catch(err => console.error(err));
//   }, []);

//   const handleChange = (e) => {
//     setOrganizer({ ...organizer, [e.target.name]: e.target.value });
//   };

//   const handleSave = async () => {
//     await axios.put('/api/organizer/profile', organizer);
//     setEditing(false);
//   };

//   return (
//     <div className="p-6 bg-white shadow-md rounded-lg max-w-xl mx-auto mt-6">
//       <h2 className="text-2xl font-semibold mb-4">My Profile</h2>

//       <div className="space-y-4">
//         <div>
//           <label className="block text-gray-700">Name</label>
//           <input
//             name="name"
//             value={organizer.name || ''}
//             onChange={handleChange}
//             disabled={!editing}
//             className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring"
//           />
//         </div>

//         <div>
//           <label className="block text-gray-700">Email</label>
//           <input
//             name="email"
//             value={organizer.email || ''}
//             onChange={handleChange}
//             disabled={!editing}
//             className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring"
//           />
//         </div>

//         <div>
//           <label className="block text-gray-700">Phone</label>
//           <input
//             name="phone"
//             value={organizer.phone || ''}
//             onChange={handleChange}
//             disabled={!editing}
//             className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring"
//           />
//         </div>

//         {editing ? (
//           <button
//             onClick={handleSave}
//             className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
//           >
//             Save Changes
//           </button>
//         ) : (
//           <button
//             onClick={() => setEditing(true)}
//             className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
//           >
//             Edit Profile
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }
import React, { useEffect, useMemo, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Pencil, Save, X, Mail, Phone, User2, Loader2 } from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import { useAuthContext } from '../../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuthContext();
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get('/organizer/profile', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(res.data);
        setDraft(res.data);
      } catch (err) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const changed = useMemo(() => {
    if (!profile || !draft) return {};
    const diff = {};
    Object.keys(draft).forEach((k) => {
      if (draft[k] !== profile[k]) diff[k] = draft[k];
    });
    return diff;
  }, [profile, draft]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setDraft(profile);
    setEditing(false);
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const payload = Object.keys(changed).length ? changed : {};
      const res = await axiosInstance.put('/organizer/profile', payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(res.data);
      setDraft(res.data);
      // Update global auth user so greeting and other places reflect changes immediately
      try {
        const updatedUser = typeof res.data === 'object' ? res.data : {};
        setUser((prev) => ({ ...(prev || {}), ...updatedUser }));
        localStorage.setItem('user', JSON.stringify({ ...(user || {}), ...updatedUser }));
      } catch {}
      setEditing(false);
      toast.success('Profile updated');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Toaster position="top-right" />
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6">
            <h1 className="text-white text-2xl font-semibold">My Profile</h1>
            <p className="text-blue-100 mt-1">Manage your organizer information</p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              <Loader2 className="w-6 h-6 mx-auto mb-3 animate-spin" /> Loading profile...
            </div>
          ) : (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <User2 className="w-4 h-4 text-blue-600" /> Name
                  </label>
                  <input
                    name="name"
                    value={draft?.name || ''}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full px-4 py-3 rounded-lg border ${editing ? 'bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'}`}
                    placeholder="Your full name"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-600" /> Email
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={draft?.email || ''}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full px-4 py-3 rounded-lg border ${editing ? 'bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'}`}
                    placeholder="you@example.com"
                  />
                </div>

                {/* Phone field removed as requested */}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                {editing ? (
                  <>
                    <button
                      onClick={handleCancel}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      <X className="w-4 h-4" /> Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-70"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save changes
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gray-900 text-white hover:bg-black"
                  >
                    <Pencil className="w-4 h-4" /> Edit profile
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
