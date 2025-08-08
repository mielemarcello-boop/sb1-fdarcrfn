import React, { useState } from 'react';
import { ArrowLeft, Download, RefreshCw, Users, Calendar, MapPin, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TravelPreference {
  id: string;
  name: string;
  email: string;
  destination: string;
  travel_style: string;
  accommodation_type: string;
  dining_preference: string;
  experience_type: string;
  group_size: string;
  budget: string;
  created_at: string;
}

const AdminSubmissions: React.FC = () => {
  const [submissions, setSubmissions] = useState<TravelPreference[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  const hasSupabaseConfig = !!(
    import.meta.env.VITE_SUPABASE_URL && 
    import.meta.env.VITE_SUPABASE_ANON_KEY
  );

  const loadSubmissions = async () => {
    if (!hasSupabaseConfig) {
      setError('Admin view requires Supabase env and SELECT policy.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-travel-preferences`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        setSubmissions(result.data);
      } else {
        throw new Error(result.error || 'Failed to load submissions');
      }
    } catch (err) {
      console.error('Failed to load submissions:', err);
      setError('Admin view requires Supabase env and SELECT policy.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatField = (value: string) => {
    return value.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Pagination
  const totalPages = Math.ceil(submissions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedSubmissions = submissions.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-stone-100">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to home
            </button>
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-stone-600" />
              <h1 className="text-xl font-serif text-stone-900">Admin Submissions</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Debug Info (Dev Mode) */}
        {import.meta.env.DEV && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm text-blue-800">
              <div className="font-medium mb-2">🔧 Supabase Configuration:</div>
              <div className="space-y-1 font-mono text-xs">
                <div>URL: {import.meta.env.VITE_SUPABASE_URL ? '✅ Set' : '❌ Missing'}</div>
                <div>Key: {import.meta.env.VITE_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing'}</div>
                {import.meta.env.VITE_SUPABASE_ANON_KEY && (
                  <div className="text-blue-600">
                    Preview: {import.meta.env.VITE_SUPABASE_ANON_KEY.substring(0, 20)}...
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={loadSubmissions}
              disabled={loading || !hasSupabaseConfig}
              className="flex items-center gap-2 bg-stone-900 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:bg-stone-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {loading ? 'Loading...' : 'Load Submissions'}
            </button>
            
            {submissions.length > 0 && (
              <div className="text-sm text-stone-600">
                {submissions.length} total submissions
              </div>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-center">
            <div className="text-amber-800 font-medium mb-2">Configuration Required</div>
            <p className="text-amber-700">{error}</p>
          </div>
        )}

        {/* Submissions Table */}
        {submissions.length > 0 && !error && (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-stone-50 border-b border-stone-100">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-stone-700">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Date
                      </div>
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-stone-700">Name</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-stone-700">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email
                      </div>
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-stone-700">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Destination
                      </div>
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-stone-700">Travel Style</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-stone-700">Budget</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-stone-700">Group Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginatedSubmissions.map((submission) => (
                    <tr key={submission.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-stone-600">
                        {formatDate(submission.created_at)}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-stone-900">
                        {submission.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-stone-600">
                        {submission.email}
                      </td>
                      <td className="px-4 py-3 text-sm text-stone-600">
                        {submission.destination}
                      </td>
                      <td className="px-4 py-3 text-sm text-stone-600">
                        <span className="px-2 py-1 bg-stone-100 rounded-full text-xs">
                          {formatField(submission.travel_style)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-stone-600">
                        {formatField(submission.budget)}
                      </td>
                      <td className="px-4 py-3 text-sm text-stone-600">
                        {formatField(submission.group_size)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-stone-100 flex items-center justify-between">
                <div className="text-sm text-stone-600">
                  Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, submissions.length)} of {submissions.length}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-stone-300 rounded hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 text-sm text-stone-600">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm border border-stone-300 rounded hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {submissions.length === 0 && !error && !loading && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-stone-900 mb-2">No submissions yet</h3>
            <p className="text-stone-600">Click "Load Submissions" to fetch data from Supabase.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminSubmissions;