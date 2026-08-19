import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Activity } from '../types';
import SkeletonLoader from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import {
  Search,
  Filter,
  Trash2,
  Eye,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Car,
  Zap,
  Utensils,
  ShoppingBag,
  Leaf
} from 'lucide-react';

export const FootprintHistoryPage: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Selected Activity for Details Modal
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const fetchActivities = async () => {
    try {
      setIsLoading(true);
      const params: any = { page, limit: 10 };
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (search) params.search = search;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await api.get('/activities', { params });
      if (res.data.success) {
        setActivities(res.data.activities);
        setTotalPages(res.data.pagination.totalPages || 1);
        setTotalCount(res.data.pagination.totalCount || 0);
      }
    } catch (err) {
      console.error('Failed to load footprint history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [page, selectedCategory, startDate, endDate]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchActivities();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this activity? Eco points awarded will be adjusted.')) {
      return;
    }

    try {
      setIsDeleting(id);
      const res = await api.delete(`/activities/${id}`);
      if (res.data.success) {
        if (selectedActivity?.id === id) setSelectedActivity(null);
        await fetchActivities();
      }
    } catch (err) {
      console.error('Failed to delete activity:', err);
    } finally {
      setIsDeleting(null);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Transportation':
        return <Car size={16} className="text-forest-800" />;
      case 'Electricity':
        return <Zap size={16} className="text-amber-500" />;
      case 'Food':
        return <Utensils size={16} className="text-emerald-500" />;
      case 'Shopping':
        return <ShoppingBag size={16} className="text-indigo-500" />;
      case 'Waste':
      default:
        return <Leaf size={16} className="text-pink-500" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">Carbon Footprint History</h2>
          <p className="mt-1 text-sm text-gray-500">
            Search, filter, and inspect details of all your logged carbon activities ({totalCount} entries).
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-3xl border border-emerald-100/80 bg-white p-5 shadow-card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative sm:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by activity, notes, or vehicle..."
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 py-2.5 pl-11 pr-4 text-sm outline-none focus:border-forest-800 focus:bg-white"
            />
          </form>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 py-2.5 px-3 text-sm font-semibold text-gray-700 outline-none focus:border-forest-800 focus:bg-white"
            >
              <option value="All">All Categories</option>
              <option value="Transportation">🚗 Transportation</option>
              <option value="Electricity">⚡ Electricity</option>
              <option value="Food">🥗 Food & Meals</option>
              <option value="Shopping">🛍️ Shopping</option>
              <option value="Waste">♻️ Waste & Recycling</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div className="flex gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 py-2 px-2 text-xs outline-none focus:border-forest-800"
              title="From date"
            />
            {(search || selectedCategory !== 'All' || startDate || endDate) && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                  setStartDate('');
                  setEndDate('');
                  setPage(1);
                }}
                className="rounded-2xl border border-gray-200 px-3 text-xs font-bold text-gray-600 hover:bg-gray-100"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Activity Table / List */}
      <div className="rounded-3xl border border-emerald-100/80 bg-white shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <SkeletonLoader type="table" />
          </div>
        ) : activities.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Footprints}
              title="No activities found"
              description="No logged activities match your current search or category filter criteria."
              actionText="Log New Activity"
              actionHref="/track"
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100 bg-emerald-50/40 text-[11px] font-bold uppercase tracking-wider text-gray-600">
                  <tr>
                    <th className="px-6 py-4">Activity & Category</th>
                    <th className="px-6 py-4">Quantity</th>
                    <th className="px-6 py-4">Estimated CO₂e</th>
                    <th className="px-6 py-4">Carbon Saved</th>
                    <th className="px-6 py-4">Eco Points</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {activities.map((act) => (
                    <tr key={act.id} className="hover:bg-emerald-50/20 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 shadow-sm">
                            {getCategoryIcon(act.category)}
                          </div>
                          <div>
                            <p className="font-bold text-[#172018] capitalize">
                              {act.activityType.replace(/_/g, ' ')}
                            </p>
                            <p className="text-xs text-gray-500 flex items-center gap-1.5 flex-wrap">
                              <span>{act.category}</span>
                              {act.cookingMethod && (
                                <span className="font-medium text-emerald-800 bg-emerald-100/70 px-1.5 py-0.2 rounded text-[10px]">
                                  🍳 {act.cookingMethod}
                                </span>
                              )}
                              {act.vehicleType && (
                                <span className="font-medium text-gray-600 bg-gray-100 px-1.5 py-0.2 rounded text-[10px]">
                                  🚗 {act.vehicleType}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        {act.quantity} {act.unit}
                      </td>

                      <td className="px-6 py-4 font-bold text-[#172018]">
                        {act.co2Emitted > 0 ? `${act.co2Emitted} kg` : '0 kg'}
                      </td>

                      <td className="px-6 py-4">
                        {act.co2Saved > 0 ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-100/60 px-2 py-0.5 rounded-full text-xs">
                            -{act.co2Saved} kg
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-extrabold text-forest-800 bg-emerald-100 px-2.5 py-0.5 rounded-full text-xs">
                          +{act.ecoPointsEarned} pts
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-gray-500">
                        {new Date(act.activityDate).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedActivity(act)}
                            className="rounded-xl p-2 text-gray-400 hover:bg-emerald-50 hover:text-forest-800 transition"
                            title="View details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(act.id)}
                            disabled={isDeleting === act.id}
                            className="rounded-xl p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                            title="Delete activity"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100 bg-white px-6 py-4">
                <p className="text-xs text-gray-500">
                  Page <span className="font-bold">{page}</span> of <span className="font-bold">{totalPages}</span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex items-center gap-1 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="flex items-center gap-1 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Activity Details Modal */}
      {selectedActivity && (
        <Modal
          isOpen={!!selectedActivity}
          onClose={() => setSelectedActivity(null)}
          title="Activity Details"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-forest-800 shadow-sm">
                {getCategoryIcon(selectedActivity.category)}
              </div>
              <div>
                <h4 className="text-base font-bold text-[#172018] capitalize">
                  {selectedActivity.activityType.replace(/_/g, ' ')}
                </h4>
                <p className="text-xs text-gray-500">{selectedActivity.category}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3">
                <span className="text-gray-400 font-medium">Quantity</span>
                <p className="text-sm font-bold text-[#172018] mt-0.5">
                  {selectedActivity.quantity} {selectedActivity.unit}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3">
                <span className="text-gray-400 font-medium">Estimated Emissions</span>
                <p className="text-sm font-bold text-forest-900 mt-0.5">
                  {selectedActivity.co2Emitted} kg CO₂e
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3">
                <span className="text-gray-400 font-medium">Carbon Saved</span>
                <p className="text-sm font-bold text-emerald-600 mt-0.5">
                  {selectedActivity.co2Saved > 0 ? `${selectedActivity.co2Saved} kg` : '0 kg'}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3">
                <span className="text-gray-400 font-medium">Eco Points Earned</span>
                <p className="text-sm font-bold text-forest-800 mt-0.5">
                  +{selectedActivity.ecoPointsEarned} pts
                </p>
              </div>
            </div>

            {selectedActivity.cookingMethod && (
              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3 text-xs">
                <span className="text-gray-400 font-medium">Cooking Appliance / Method</span>
                <p className="font-semibold text-emerald-800 mt-0.5 flex items-center gap-1">
                  <span>🍳 {selectedActivity.cookingMethod}</span>
                </p>
              </div>
            )}

            {selectedActivity.vehicleType && (
              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3 text-xs">
                <span className="text-gray-400 font-medium">Vehicle & Fuel</span>
                <p className="font-semibold text-gray-700 mt-0.5">
                  {selectedActivity.vehicleType} ({selectedActivity.fuelType || 'Standard'})
                </p>
              </div>
            )}

            {selectedActivity.notes && (
              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3 text-xs">
                <span className="text-gray-400 font-medium">Notes</span>
                <p className="font-medium text-gray-700 mt-0.5">{selectedActivity.notes}</p>
              </div>
            )}

            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-[11px] text-gray-600">
              💡 <span className="font-semibold">Calculated:</span> Based on standardized lifecycle conversion factors (DEFRA & EPA).
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="rounded-xl bg-forest-800 px-5 py-2 text-xs font-bold text-white shadow hover:bg-forest-900 transition"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default FootprintHistoryPage;
