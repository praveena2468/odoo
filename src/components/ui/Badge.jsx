const statusConfig = {
  // Vehicle statuses
  'Active':       { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'In Transit':   { bg: 'bg-sky-100',     text: 'text-sky-700',     dot: 'bg-sky-500' },
  'Maintenance':  { bg: 'bg-amber-100',   text: 'text-amber-700',   dot: 'bg-amber-500' },
  'Inactive':     { bg: 'bg-gray-100',    text: 'text-gray-600',    dot: 'bg-gray-400' },
  // Driver statuses
  'On Duty':      { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'Off Duty':     { bg: 'bg-gray-100',    text: 'text-gray-600',    dot: 'bg-gray-400' },
  'Leave':        { bg: 'bg-purple-100',  text: 'text-purple-700',  dot: 'bg-purple-500' },
  // Trip statuses
  'Completed':    { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'Scheduled':    { bg: 'bg-blue-100',    text: 'text-blue-700',    dot: 'bg-blue-500' },
  'Cancelled':    { bg: 'bg-rose-100',    text: 'text-rose-700',    dot: 'bg-rose-500' },
  // Maintenance statuses
  'In Progress':  { bg: 'bg-amber-100',   text: 'text-amber-700',   dot: 'bg-amber-500' },
};

export default function Badge({ status, className = '' }) {
  const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} flex-shrink-0`} />
      {status}
    </span>
  );
}
