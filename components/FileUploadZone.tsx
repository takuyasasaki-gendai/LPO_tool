'use client';

import { useRef, useState } from 'react';
import { Upload, X, FileText, CheckCircle } from 'lucide-react';

interface FileUploadZoneProps {
  label: string;
  description: string;
  accept?: string;
  value: File | null;
  onChange: (file: File | null) => void;
  icon?: React.ReactNode;
  color?: string;
}

export default function FileUploadZone({
  label,
  description,
  accept = '.xlsx,.xls,.csv',
  value,
  onChange,
  icon,
  color = 'blue',
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const colorMap: Record<string, { border: string; bg: string; text: string; badge: string }> = {
    blue: {
      border: 'border-blue-400',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      badge: 'bg-blue-100 text-blue-700',
    },
    purple: {
      border: 'border-purple-400',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      badge: 'bg-purple-100 text-purple-700',
    },
    green: {
      border: 'border-green-400',
      bg: 'bg-green-50',
      text: 'text-green-600',
      badge: 'bg-green-100 text-green-700',
    },
    orange: {
      border: 'border-orange-400',
      bg: 'bg-orange-50',
      text: 'text-orange-600',
      badge: 'bg-orange-100 text-orange-700',
    },
  };

  const colors = colorMap[color] || colorMap.blue;

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onChange(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleClick = () => inputRef.current?.click();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onChange(file);
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-xs font-semibold ${colors.badge} px-2 py-0.5 rounded-full`}>
          {label}
        </span>
        <span className="text-xs text-gray-500">{description}</span>
      </div>

      {value ? (
        <div className={`flex items-center gap-3 p-3 rounded-xl border ${colors.border} ${colors.bg} transition-all duration-200`}>
          <CheckCircle className={`w-5 h-5 ${colors.text} flex-shrink-0`} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">{value.name}</p>
            <p className="text-xs text-gray-500">{(value.size / 1024).toFixed(1)} KB</p>
          </div>
          <button
            onClick={() => onChange(null)}
            className="p-1 hover:bg-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
          </button>
        </div>
      ) : (
        <div
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200
            ${isDragging
              ? `${colors.border} ${colors.bg} scale-[1.01]`
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }
          `}
        >
          <div className={`flex items-center justify-center gap-2 ${isDragging ? colors.text : 'text-gray-400'}`}>
            <Upload className="w-4 h-4" />
            <span className="text-sm">ファイルをドロップ または クリックして選択</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Excel (.xlsx, .xls) / CSV対応</p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
