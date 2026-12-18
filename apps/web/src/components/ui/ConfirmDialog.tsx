// import { LogOut } from 'lucide-react';
// import { Modal } from './Modal';

// type Props = {
//   open: boolean;
//   title: string;
//   message: string;
//   confirmLabel: string;
//   onConfirm: () => void;
//   onCancel: () => void;
// };

// export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel }: Props) {
//   return (
//     <Modal open={open} onClose={onCancel} ariaLabel={title} widthClass="max-w-sm">
//       <div className="text-center">
//         <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
//           <LogOut size={22} />
//         </div>
//         <h3 className="mt-4 text-lg font-semibold text-gray-900">{title}</h3>
//         <p className="mt-1 text-sm text-gray-500">{message}</p>
//         <div className="mt-6 grid grid-cols-2 gap-3">
//           <button className="btn-secondary" onClick={onCancel}>Cancel</button>
//           <button className="btn-danger" onClick={onConfirm}>{confirmLabel}</button>
//         </div>
//       </div>
//     </Modal>
//   );
// }

import { LogOut, type LucideIcon } from 'lucide-react';
import { Modal } from './Modal';

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  icon?: LucideIcon;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ open, title, message, confirmLabel, icon: Icon = LogOut, loading, onConfirm, onCancel }: Props) {
  return (
    <Modal open={open} onClose={onCancel} ariaLabel={title} widthClass="max-w-sm">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Icon size={22} />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-gray-900">{title}</h3>
        <p className="mt-1 text-sm text-gray-500">{message}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button className="btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}