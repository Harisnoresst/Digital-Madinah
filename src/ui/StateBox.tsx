export default function StateBox({ loading, error }: { loading: boolean; error: string | null }) {
  if (loading) {
    return (
      <div className="rounded-3xl border border-primary-900/10 bg-white p-8 text-center text-sm text-gray-500">
        Memuat data...
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
        {error}
      </div>
    );
  }
  return null;
}
